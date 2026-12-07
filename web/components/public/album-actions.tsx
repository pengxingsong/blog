"use client";

import Link from "next/link";
import {
  usePlayer,
  type PlayerTrack,
} from "@/components/public/player-context";

export function PlayAllButton({ tracks }: { tracks: PlayerTrack[] }) {
  const { playQueue } = usePlayer();
  const playable = tracks.filter((t) => t.audioUrl);
  return (
    <button
      type="button"
      disabled={!playable.length}
      onClick={() => playQueue(tracks, 0)}
      style={{
        padding: "0.55rem 1.1rem",
        borderRadius: "999px",
        border: "none",
        background: playable.length ? "var(--accent)" : "var(--border)",
        color: playable.length ? "var(--bg)" : "var(--muted)",
        fontWeight: 600,
        cursor: playable.length ? "pointer" : "not-allowed",
      }}
    >
      播放全部
    </button>
  );
}

export function TrackRow({
  track,
  queue,
  index,
}: {
  track: PlayerTrack;
  queue: PlayerTrack[];
  index: number;
}) {
  const { playTrack, current, playing } = usePlayer();
  const active = current?.id === track.id;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "2rem 1fr auto",
        gap: "0.75rem",
        alignItems: "center",
        padding: "0.65rem 0.5rem",
        borderRadius: "0.5rem",
        background: active ? "color-mix(in srgb, var(--accent) 12%, transparent)" : "transparent",
      }}
    >
      <button
        type="button"
        onClick={() => playTrack(track, queue)}
        disabled={!track.audioUrl}
        aria-label={`播放 ${track.title}`}
        style={{
          border: "none",
          background: "transparent",
          color: track.audioUrl ? "var(--text)" : "var(--muted)",
          cursor: track.audioUrl ? "pointer" : "not-allowed",
          fontWeight: 600,
        }}
      >
        {active && playing ? "❚❚" : index + 1}
      </button>
      <div style={{ minWidth: 0 }}>
        <Link
          href={`/song/${track.slug}`}
          style={{
            color: "var(--text)",
            textDecoration: "none",
            fontWeight: 600,
            display: "block",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {track.title}
        </Link>
        <div style={{ color: "var(--muted)", fontSize: "0.8125rem" }}>
          {track.artist}
          {!track.audioUrl ? " · 暂无音频" : ""}
        </div>
      </div>
      <button
        type="button"
        onClick={() => playTrack(track, queue)}
        disabled={!track.audioUrl}
        style={{
          border: "1px solid var(--border)",
          background: "transparent",
          color: "var(--text)",
          borderRadius: "999px",
          padding: "0.25rem 0.75rem",
          fontSize: "0.8125rem",
          cursor: track.audioUrl ? "pointer" : "not-allowed",
        }}
      >
        播放
      </button>
    </div>
  );
}
