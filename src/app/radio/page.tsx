"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Music } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { NowPlaying, TrackSummary } from "@/lib/listenbrainz";


interface Track {
    name: string;
    artist: { "#text": string };
    album: { "#text": string };
    image: { "#text": string; size: string }[];
    "@attr"?: { nowplayingz: string };
}


const SOUNDCLOUD_TRACKS = [
    {
        title: "Willmade Sound Radio Ep.5",
        url: "https://soundcloud.com/willmadesound/wiillmade-sound-radio-005",
        id: "253A978582841",
    },
    {
        title: "Willmade Sound Radio Ep.4",
        url: "https://soundcloud.com/willmadesound/willmadesoundradio-ep004",
        id: "253A949119586",
    },
    {
        title: "Willmade Sound Radio Ep.3",
        url: "https://soundcloud.com/willmadesound/willmade-sound-radio-03",
        id: "253A794231971",
    },
    {
        title: "Willmade Sound Radio Ep.2",
        url: "https://soundcloud.com/willmadesound/willmade-sound-02",
        id: "253A771166015",
    },
    {
        title: "Willmade Sound Radio Ep.1",
        url: "https://soundcloud.com/willmadesound/willmade-sound-01",
        id: "253A767252476",
    },
    {
        title: "Willmade Sound Radio Ep.10",
        url: "https://soundcloud.com/willmadesound/willmade-sound-radio-010",
        id: "253A1114217008",
    },
    {
        title: "Willmade Sound Radio Ep.9s",
        url: "https://soundcloud.com/willmadesound/willmade-sound-radio-ep009s",
        id: "253A1045410208",
    },
    {
        title: "Willmade Sound Radio Ep.8",
        url: "https://soundcloud.com/willmadesound/willmade-sound-radio-008",
        id: "253A1019866048",
    },
    {
        title: "Willmade Sound Radio Ep.7",
        url: "https://soundcloud.com/willmadesound/wsr-episode-07",
        id: "253A998135152",
    },
    {
        title: "Willmade Sound Radio Ep.6",
        url: "https://soundcloud.com/willmadesound/willmade-sound-radio-006",
        id: "253A987736027",
    },
];

const POLL_MS = 30_000;

/** Soundcloud widget URL built from the track's own permalink. Never autoplays. */
function soundcloudEmbed(trackID: string) {
  if (!/^\d+$/.test(trackID)) return "about:blank";
  const params = new URLSearchParams({
    url: `https://api.soundcloud.com/tracks/${trackID}`,
    color: "#ff5500",
    auto_play: "false",
    hide_related: "true",
    show_comments: "false",
    show_user: "true",
    show_reposts: "false",
    show_teaser: "false",
    visual: "true",
  });
  return `https://w.soundcloud.com/player/?${params.toString()}`;
}

/** Album art, or a neutral tile when LBz has no cover match. */
function AlbumArt({ track, size }: { track: TrackSummary; size: number }) {
  if (!track.artUrl) {
    return (
      <div
          aria-hidden="true"
          className="flex shrink-0 items-center justify-center rounded bg-muted text-muted-foreground"
          style={{ width: size, height: size }}
      >
          <Music className="h-1/3 w-1/3" />
      </div>
    );
  }
  return (
      // Deco: title and artist are right beside it as text,
      // 'unoptimized': Cover art archive => archive.org mirrors,
      // so the browser loads it directly instead of the image optimizer.
      <Image
          src={track.artUrl}
          alt=""
          width={size}
          height={size}
          unoptimized
          className="shrink-0 rounded"
      />
  );
}

function NowPlayingSkeleton() {
    return (
        <Card aria-hidden="true">
            <CardContent className="flex items-center gap-6 p-6">
                <Skeleton className="w-24 h-24 rounded-md" />
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-1/3" />
                </div>
            </CardContent>
        </Card>
    );
}

function RecentTrackSkeleton() {
    return (
        <Card aria-hidden="true">
            <CardContent className="flex items-center gap-4 p-3">
                <Skeleton className="w-12 h-12 rounded" />
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                </div>
            </CardContent>
        </Card>
    );
}


export default function RadioPage() {
  const [data, setData] = useState<NowPlaying | null>(null);
  const loading = data === null;

  useEffect(() => {
    let cancelled = false;

    async function fetchNowPlaying () {
      // Don't spend reqs on bg tab.
      if (document.hidden) return;
      try {
          const res = await fetch("/api/now-playing");
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const json = (await res.json()) as NowPlaying;
          if (!cancelled) setData(json);
      } catch {
          if (!cancelled) setData({ status: "offline", reason: "upstream" });
      }
    }

    fetchNowPlaying();
    const interval = setInterval(fetchNowPlaying, POLL_MS);
    document.addEventListener("visibiltychange", fetchNowPlaying);
    return () => {
        cancelled = true;
        clearInterval(interval);
        document.removeEventListener("visibiltychange", fetchNowPlaying);
    };
  }, []);

  const ok = data?.status === "ok" ? data : null;
  const current = ok?.current ?? null;
  const recent = ok?.recent ?? [];
  const isPlaying = ok?.isPlaying ?? false;







    return (
        <div className="container max-w-4xl py-6 lg:py-10">
            <div className="flex flex-col items-center gap-4 md:flex-row md:justify-between md:gap-8">
                <div className="flex-1 space-y-4">
                    <h1 className="inline-block font-black italic text-4xl lg:text-5xl">
                        Radio
                    </h1>
                    <p className="text-xl text-muted-foreground font-bold">
                        What I&apos;m listening to...
                    </p>
                </div>
            </div>

            <hr className="mt-8" />

            {/* Now playing section*/}
            <section
                className="mt-10"
                aria-labelledby="now-playing-heading"
                aria-live="polite"
                aria-busy={loading}
            >
                <h2
                    id="now-playing-heading"
                    className="text-2xl font-bold mb-6 flex items-center gap-2"
                >
                    {isPlaying && (
                        <span aria-hidden="true" className="relative flex h-3 w-3">
                            <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-600"></span>
                        </span>
                    )}
                    {loading ? "Loading..." : isPlaying ? "Now Playing" : "Last Played"}
                </h2>

                {loading ? (
                    <NowPlayingSkeleton />
                ) : current ? (
                    <Card>
                        <CardContent className="flex items-center gap-6 p-6">
                            <AlbumArt track={current} size={96} />
                            <div className="flex-1 min-w-0">
                                <p className="text-xl font-bold truncate">{current.track}</p>
                                <p className="truncate">{current.artist}</p>
                                {current.album && (
                                    <p className="text-muted-foreground truncate">
                                        {current.album}
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardContent className="p-6">
                            <p className="text-muted-foreground">
                                {data?.status === "offline"
                                    ? "The listening feed is offline right now."
                                    : "Nothing playing right now."}
                            </p>
                        </CardContent>
                    </Card>
                )}
            </section>

            {/*Recentky played section*/}
            <section className="mt-12" aria-labelledby="recent-heading" aria-busy={loading}>
                <h2 id="recent-heading" className="text-2xl font-bold mb-6">
                    Recently Played
                </h2>

                {loading ? (
                    <div className="space-y-3">
                        {[...Array(5)].map((_, i) => (
                            <RecentTrackSkeleton key={i} />
                        ))}
                    </div>
                ) : recent.length > 0 ? (
                    <ul className="space-y-3">
                        {recent.map((track, index) => (
                            <li key={`${track.listenedAt ?? "now"}-${index}`}>
                                <Card className="hover:bg-accent transition-colors">
                                    <CardContent className="flex items-center gap-4 p-3">
                                        <AlbumArt track={track} size={48} />
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium truncate">{track.track}</p>
                                            <p className="text-sm text-muted-foreground truncate">
                                                {track.artist}
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <Card>
                        <CardContent className="p-6">
                            <p className="text-muted-foreground">No recent tracks</p>
                        </CardContent>
                    </Card>
                )}
            </section>

            {/*Willmade Sound Radio Section*/}
            <section className="mt-12" aria-labelledby="wsr-heading">
                <h2 id="wsr-heading" className="text-2xl font-bold mb-2">Willmade Sound Radio</h2>
                <p className="text-muted-foreground mb-6">
                    Episodes I&apos;ve uploaded to Soundcloud.
                </p>

                {SOUNDCLOUD_TRACKS.length > 0 ? (
                        <div className="grid gap-4">
                            {SOUNDCLOUD_TRACKS.map((track) => (
                                <Card key={track.url} className="overflow-hidden">
                                    <CardContent className="p-0">
                                        <iframe
                                         width="100%"
                                         height={166}
                                         loading="lazy"
                                         src={soundcloudEmbed(track.id)}
                                         title={`${track.title} on SoundCloud`}
                                         className="border-0 overflow-hidden rounded-lg"
                                         />
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    ) : (
                    <Card>
                        <CardContent className="p-6">
                            <p className="text-muted-foreground">No tracks uploaded yet</p>
                        </CardContent>
                    </Card>
                    )}
            </section>
        </div>
    );
}
