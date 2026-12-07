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
    <div style={{ display: "grid", gap: "1.75rem", maxWidth: "68rem" }}>
      <Link
        href="/music"
        style={{
          color: "var(--muted)",
          textDecoration: "none",
          width: "fit-content",
          fontSize: "0.875rem",
        }}
      >
        ← 返回歌曲库
      </Link>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(11rem, 15rem) minmax(0, 1fr)",
          gap: "1.5rem",
          alignItems: "start",
        }}
      >
        <div
          style={{
            aspectRatio: "1",
            borderRadius: "0.9rem",
            overflow: "hidden",
            background: "var(--surface)",
            boxShadow: "0 12px 40px rgba(0,0,0,0.28)",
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
        <div style={{ display: "grid", gap: "0.85rem", alignContent: "start" }}>
          {album.category ? (
            <span style={{ color: "var(--muted)", fontSize: "0.8125rem" }}>
              {album.category.name}
            </span>
          ) : null}
          <h1
            style={{
              margin: 0,
              fontSize: "clamp(1.5rem, 2.4vw, 2rem)",
              fontWeight: 720,
              letterSpacing: "0.01em",
            }}
          >
            {album.title}
          </h1>
          {album.description ? (
            <p
              style={{
                margin: 0,
                lineHeight: 1.7,
                color: "var(--muted)",
                maxWidth: "38rem",
              }}
            >
              {album.description}
            </p>
          ) : (
            <p style={{ margin: 0, color: "var(--muted)" }}>{album.artist}</p>
          )}
          <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.875rem" }}>
            {album.releaseYear ? `发行日期 ${album.releaseYear}` : ""}
            {album.releaseYear ? " · " : ""}
            {album.tracks.length} 首
          </p>
          <div style={{ display: "flex", gap: "0.85rem", alignItems: "center" }}>
            <PlayAllButton tracks={queue} />
            <span style={{ color: "var(--muted)", fontSize: "0.875rem" }}>
              下载当前专辑（即将推出）
            </span>
          </div>
        </div>
      </section>

      <section style={{ display: "grid", gap: "0.85rem" }}>
        <h2 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 650 }}>
          专辑曲目
        </h2>
        {queue.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>暂无曲目</p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(16rem, 1fr))",
              gap: "0.25rem 1.25rem",
            }}
          >
            {queue.map((track, i) => (
              <TrackRow key={track.id} track={track} queue={queue} index={i} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
