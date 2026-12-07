import { notFound } from "next/navigation";
import { SongStage } from "@/components/public/song-stage";
import { apiGet, ApiError } from "@/lib/api";
import { toPlayerTrack, type TrackDetail } from "@/lib/music";

type Params = Promise<{ slug: string }>;

async function loadTrack(slug: string): Promise<TrackDetail | null> {
  try {
    return await apiGet<TrackDetail>(
      `/api/music/tracks/${encodeURIComponent(slug)}`,
    );
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export default async function SongPage({ params }: { params: Params }) {
  const { slug } = await params;
  const track = await loadTrack(slug);
  if (!track) notFound();

  const cover = track.coverUrl || track.album.coverUrl;
  const playerTrack = toPlayerTrack(track, track.album.artist, cover);

  return (
    <SongStage
      track={playerTrack}
      lyrics={track.lyrics}
      albumTitle={track.album.title}
      albumSlug={track.album.slug}
    />
  );
}
