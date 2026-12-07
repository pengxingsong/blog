"use client";

import { CaretRightOutlined } from "@ant-design/icons";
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
        display: "inline-flex",
        alignItems: "center",
        gap: "0.4rem",
        padding: "0.6rem 1.25rem",
        borderRadius: "999px",
        border: "none",
        background: playable.length ? "var(--accent)" : "var(--border)",
        color: playable.length ? "#0b1214" : "var(--muted)",
        fontWeight: 650,
        fontSize: "0.9375rem",
        lineHeight: 1,
        cursor: playable.length ? "pointer" : "not-allowed",
      }}
    >
      <CaretRightOutlined style={{ fontSize: 18 }} />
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
  const { playTrack, current, playing, toggle } = usePlayer();
  const active = current?.id === track.id;

  return (
    <div
      role="button"
      tabIndex={track.audioUrl ? 0 : -1}
      onClick={() => {
        if (!track.audioUrl) return;
        if (active) toggle();
        else playTrack(track, queue);
      }}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        if (!track.audioUrl) return;
        if (active) toggle();
        else playTrack(track, queue);
      }}
      aria-label={`播放 ${track.title}`}
      style={{
        display: "grid",
        gridTemplateColumns: "1.5rem 2.35rem 1fr auto",
        gap: "0.7rem",
        alignItems: "center",
        width: "100%",
        textAlign: "left",
        padding: "0.45rem 0.35rem",
        borderRadius: "0.55rem",
        background: active
          ? "color-mix(in srgb, var(--accent) 14%, transparent)"
          : "transparent",
        cursor: track.audioUrl ? "pointer" : "not-allowed",
        opacity: track.audioUrl ? 1 : 0.55,
      }}
    >
      <span
        style={{
          color: "var(--muted)",
          fontSize: "0.8125rem",
          fontVariantNumeric: "tabular-nums",
          textAlign: "center",
        }}
      >
        {active && playing ? (
          <span style={{ color: "var(--accent)" }}>❚❚</span>
        ) : (
          index + 1
        )}
      </span>
      {track.coverUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={track.coverUrl}
          alt=""
          style={{
            width: "2.35rem",
            height: "2.35rem",
            borderRadius: "0.4rem",
            objectFit: "cover",
          }}
        />
      ) : (
        <span
          style={{
            width: "2.35rem",
            height: "2.35rem",
            borderRadius: "0.4rem",
            background: "var(--surface)",
            border: "1px solid var(--border)",
          }}
        />
      )}
      <span style={{ minWidth: 0 }}>
        <span
          style={{
            display: "block",
            fontWeight: 600,
            fontSize: "0.9rem",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {track.title}
        </span>
        <span
          style={{
            display: "block",
            color: "var(--muted)",
            fontSize: "0.75rem",
            marginTop: "0.1rem",
          }}
        >
          {track.artist}
        </span>
      </span>
      <Link
        href={`/song/${track.slug}`}
        style={{ color: "var(--muted)", fontSize: "0.75rem" }}
        onClick={(e) => e.stopPropagation()}
      >
        详情
      </Link>
    </div>
  );
}
