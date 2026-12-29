/**
 * ListenBrainz Client -- server-only
 *
 * Replaces Last.fm, which since 2026-12-01 requires a paid Pro subscription
 * for read methods (error 33). ListenBrainz reads are public: no API key,
 * nothing secret to leak.
 *
 * Everything upsteam is parsed into a small allowlisted shape here, so the
 * browser never recieves raw ListenBrainz payloads.
 */

const API_ROOT = "https://api.listenbrainz.org/1";
const COVER_ART_ROOT = "https://coverartarchive.org/release";
const TIMEOUT_MS = 5_000;
const RECENT_COUNT = 5;

/**
 * ListenBrainz usernames: letters, digits, and a few separators. */
const USERNAME_RE = /^[A-Za-z0-9_.-]{1,64}$/;
/** MusicBrainz IDs are UUIDs. */
const MBID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type TrackSummary = {
  track: string;
  artist: string;
  album: string | null;
  /**Coverart thumbnail or null when ListenBrainz has no match */
  artUrl: string | null;
  /** Unix seconds; null for playing-now track */
  listenedAt: number | null;
};

export type NowPlaying =
  | {
      status: "ok";
      isPlaying: boolean;
      current: TrackSummary | null;
      recent: TrackSummary[];
    }
  | { status: "offline"; reason: "unconfigured" | "upstream" };

function isRecord(v: unknown): v is Record<string, unknown>{
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function str(v: unknown, max = 300): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim();
  return s.length > 0 ? s.slice(0, max) : null;
}

function coverArt(mapping: unknown): string | null {
  if (!isRecord(mapping)) return null;
  const mbid = mapping.caa_release_mbid;
  const id = mapping.caa_id;
  if (typeof mbid !== "string" || !MBID_RE.test(mbid)) return null;
  if (typeof id !== "number" || !Number.isSafeInteger(id) || id <= 0) return null;
  return `${COVER_ART_ROOT}/${mbid}/${id}-250.jpg`;
}

function parseListen(raw: unknown): TrackSummary | null {
  if (!isRecord(raw) || !isRecord(raw.track_metadata)) return null;
  const meta = raw.track_metadata;


  const track = str(meta.track_name);
  const artist = str(meta.artist_name);
  if (!track || !artist) return null;

  const listenedAt =
    typeof raw.listened_at === "number" && Number.isSafeInteger(raw.listened_at)
      ? raw.listened_at
      : null;

  return {
    track,
    artist,
    album: str(meta.release_name),
    artUrl: coverArt(meta.mbid_mapping),
    listenedAt,
  };
}

function parseListens(body: unknown): TrackSummary[] {
  if (!isRecord(body) || !isRecord(body.payload)) return [];
  const listens = body.payload.listens;
  if (!Array.isArray(listens)) return [];
  return listens
    .map(parseListen)
    .filter((t): t is TrackSummary => t !== null);
}


/**BLOCK 5: Fetch Wrapper*/
async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "willmadestudios.com (+https://willmadestudios.com)",
    },
    // One upsteam call per 30s per URL, howeva many peeps poll
    next: { revalidate: 30 },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`ListenBrainz HTTP ${res.status}`);
  return res.json();
}


/**Failure logging*/
function logFailure(endpoint: string, err: unknown) {
  // Log which call failed  and the error class only - never URLs or config
  console.error(
      `now-playing: ${endpoint} failed:`,
      err instanceof Error ? err.name : "unknown"
  );
}

/**BLOCK 6: Exported Funcs*/
export async function getNowPlaying(): Promise<NowPlaying> {
  const user = process.env.LISTENBRAINZ_USER?.trim();
  if (!user || !USERNAME_RE.test(user)) {
    return { status: "offline", reason: "unconfigured" };
  }
  const u = encodeURIComponent(user);

  // allSettled: one failing call no longer sinks the other.
  const [nowResult, listensResult] = await Promise.allSettled([
    getJson(`${API_ROOT}/user/${u}/playing-now`),
    getJson(`${API_ROOT}/user/${u}/listens?count=${RECENT_COUNT + 1}`),
  ]);

  if (nowResult.status === "rejected") logFailure("playing-now", nowResult.reason);
  if (listensResult.status === "rejected") logFailure("listens", listensResult.reason);
  
  const playingNow =
      nowResult.status === "fulfilled"
          ? (parseListens(nowResult.value)[0] ?? null)
          : null;
  const history =
      listensResult.status === "fulfilled" ? parseListens(listensResult.value) : null;

  //Something is playing: show it, with whatever history we have.
  if (playingNow) {
    // The current track can already be logged as a listen: don't show it twice.
    const latest = history?.[0];
    const repeated =
      latest?.track === playingNow.track && latest?.artist === playingNow.artist;
    const past = repeated ? history?.slice(1) : history;

    return {
      status: "ok",
      isPlaying: true,
      current: playingNow,
      recent: history?.slice(0, RECENT_COUNT) ?? [],
    };
  }

  // Nothing is playing (or playing-now failed) and no history: truly offline.
  if (!history) return { status: "offline", reason: "upstream" };

  return {
      status: "ok",
      isPlaying: false,
      current: history[0] ?? null,
      recent: history.slice(1, RECENT_COUNT + 1),
  };
}
