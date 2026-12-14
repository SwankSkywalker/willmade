import { getNowPlaying } from "@/lib/listenbrainz";

//Regenerated at most every 30s (was `force-static`, which froze the force-static
// response into every build).
export const revalidate = 30;

export async function GET() {
  const data = await getNowPlaying();
  return Response.json(data);
}
