import Link from "next/link";
import { notFound } from "next/navigation";
import {
  PlayAllButton,
  TrackRow,
} from "@/components/public/album-actions";
import { apiGet, ApiError } from "@/lib/api";
import { toPlayerTrack, type AlbumDetail } from "@/lib/music";

type Params = Promise<{ slug: string }>;

async function loadAlbum(slug: string): Promise<AlbumDetail | null> {
  try {
    return await apiGet<AlbumDetail>(
      `/api/music/albums/${encodeURIComponent(slug)}`,
    );
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export default async function AlbumPage({ params }: { params: Params }) {
  const { slug } = await params;
  const album = await loadAlbum(slug);
  if (!album) notFound();

  const queue = album.tracks.map((t) =>
    toPlayerTrack(t, album.artist, album.coverUrl),
  );

  return (
    <div style={{ display: "grid", gap: "1.5rem", maxWidth: "48rem" }}>
      <Link
        href="/music"
        style={{ color: "var(--muted)", textDecoration: "none", width: "fit-content" }}
      >
        ← 返回歌曲库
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
          {album.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={album.coverUrl}
              alt=""
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : null}
        </div>
        <div style={{ display: "grid", gap: "0.75rem" }}>
          {album.category ? (
            <span style={{ color: "var(--muted)", fontSize: "0.8125rem" }}>
              {album.category.name}
            </span>
          ) : null}
          <h1 style={{ margin: 0, fontSize: "1.75rem" }}>{album.title}</h1>
          <p style={{ margin: 0, color: "var(--muted)" }}>{album.artist}</p>
          {album.description ? (
            <p style={{ margin: 0, lineHeight: 1.6 }}>{album.description}</p>
          ) : null}
          <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.875rem" }}>
            {album.releaseYear ? `发行 ${album.releaseYear} · ` : ""}
            {album.tracks.length} 首
          </p>
          <PlayAllButton tracks={queue} />
        </div>
      </section>

      <section style={{ display: "grid", gap: "0.35rem" }}>
        <h2 style={{ margin: 0, fontSize: "1.125rem" }}>专辑曲目</h2>
        {queue.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>暂无曲目</p>
        ) : (
          queue.map((track, i) => (
            <TrackRow key={track.id} track={track} queue={queue} index={i} />
          ))
        )}
      </section>
    </div>
  );
}
