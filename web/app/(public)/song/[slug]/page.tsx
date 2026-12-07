import Link from "next/link";
import { notFound } from "next/navigation";
import { SongPlayButton } from "@/components/public/song-play-button";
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
    <div style={{ display: "grid", gap: "1.5rem", maxWidth: "48rem" }}>
      <Link
        href={`/album/${track.album.slug}`}
        style={{ color: "var(--muted)", textDecoration: "none", width: "fit-content" }}
      >
        ← 返回专辑
      </Link>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(10rem, 14rem) 1fr",
          gap: "1.25rem",
          alignItems: "start",
        }}
      >
        <div
          style={{
            aspectRatio: "1",
            borderRadius: "0.85rem",
            overflow: "hidden",
            border: "1px solid var(--border)",
            background: "var(--surface)",
          }}
        >
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover}
              alt=""
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : null}
        </div>
        <div style={{ display: "grid", gap: "0.75rem" }}>
          <h1 style={{ margin: 0, fontSize: "1.75rem" }}>{track.title}</h1>
          <p style={{ margin: 0, color: "var(--muted)" }}>
            {track.artist || track.album.artist}
          </p>
          <p style={{ margin: 0, fontSize: "0.9375rem" }}>
            所属专辑：{" "}
            <Link
              href={`/album/${track.album.slug}`}
              style={{ color: "var(--accent)" }}
            >
              {track.album.title}
            </Link>
          </p>
          <SongPlayButton track={playerTrack} />
        </div>
      </section>
    </div>
  );
}
