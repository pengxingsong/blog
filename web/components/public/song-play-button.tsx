"use client";

import {
  CaretRightOutlined,
  PauseOutlined,
} from "@ant-design/icons";
import {
  usePlayer,
  type PlayerTrack,
} from "@/components/public/player-context";

export function SongPlayButton({ track }: { track: PlayerTrack }) {
  const { playTrack, current, playing, toggle } = usePlayer();
  const active = current?.id === track.id;
  const disabled = !track.audioUrl;
  const isPlaying = active && playing;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        if (active) toggle();
        else playTrack(track);
      }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.4rem",
        padding: "0.65rem 1.35rem",
        borderRadius: "999px",
        border: "none",
        background: disabled ? "var(--border)" : "var(--accent)",
        color: disabled ? "var(--muted)" : "#0b1214",
        fontWeight: 650,
        fontSize: "0.9375rem",
        lineHeight: 1,
        cursor: disabled ? "not-allowed" : "pointer",
        width: "fit-content",
      }}
    >
      {!disabled ? (
        isPlaying ? (
          <PauseOutlined style={{ fontSize: 16 }} />
        ) : (
          <CaretRightOutlined style={{ fontSize: 18 }} />
        )
      ) : null}
      {disabled
        ? "暂无音频"
        : isPlaying
          ? "暂停"
          : active
            ? "继续播放"
            : "播放歌曲"}
    </button>
  );
}
