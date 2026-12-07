"use client";

import {
  usePlayer,
  type PlayerTrack,
} from "@/components/public/player-context";

export function SongPlayButton({ track }: { track: PlayerTrack }) {
  const { playTrack, current, playing, toggle } = usePlayer();
  const active = current?.id === track.id;
  const disabled = !track.audioUrl;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        if (active) toggle();
        else playTrack(track);
      }}
      style={{
        padding: "0.6rem 1.25rem",
        borderRadius: "999px",
        border: "none",
        background: disabled ? "var(--border)" : "var(--accent)",
        color: disabled ? "var(--muted)" : "var(--bg)",
        fontWeight: 600,
        cursor: disabled ? "not-allowed" : "pointer",
        width: "fit-content",
      }}
    >
      {disabled
        ? "暂无音频"
        : active && playing
          ? "暂停"
          : active
            ? "继续播放"
            : "播放歌曲"}
    </button>
  );
}
