"use client";

import Link from "next/link";
import { usePlayer } from "./player-context";

function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function PlayerBar() {
  const {
    current,
    playing,
    progress,
    duration,
    toggle,
    next,
    prev,
    seek,
    error,
  } = usePlayer();

  const ratio = duration > 0 ? progress / duration : 0;

  return (
    <footer
      style={{
        display: "grid",
        gap: "0.5rem",
        padding: "0.75rem 1.25rem",
        borderTop: "1px solid var(--border)",
        background: "var(--surface)",
        color: "var(--muted)",
        fontSize: "0.875rem",
        flexShrink: 0,
      }}
      aria-label="播放条"
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.75rem",
        }}
      >
        <button
          type="button"
          onClick={prev}
          disabled={!current}
          aria-label="上一首"
          style={ctrlBtn}
        >
          ⏮
        </button>
        <button
          type="button"
          onClick={toggle}
          disabled={!current}
          aria-label={playing ? "暂停" : "播放"}
          style={{
            ...ctrlBtn,
            width: "2.25rem",
            height: "2.25rem",
            borderRadius: "50%",
            background: current ? "var(--accent)" : "transparent",
            color: current ? "var(--bg)" : "var(--muted)",
            borderColor: current ? "var(--accent)" : "var(--border)",
          }}
        >
          {playing ? "❚❚" : "▶"}
        </button>
        <button
          type="button"
          onClick={next}
          disabled={!current}
          aria-label="下一首"
          style={ctrlBtn}
        >
          ⏭
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          {current ? (
            <>
              <div
                style={{
                  color: "var(--text)",
                  fontWeight: 600,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                <Link
                  href={`/song/${current.slug}`}
                  style={{ color: "inherit", textDecoration: "none" }}
                >
                  {current.title}
                </Link>
              </div>
              <div style={{ fontSize: "0.75rem" }}>{current.artist}</div>
            </>
          ) : (
            <span>还没开始播放 · 去歌曲库选歌</span>
          )}
          {error ? (
            <div style={{ color: "var(--danger, #c45)", fontSize: "0.75rem" }}>
              {error}
            </div>
          ) : null}
        </div>

        {!current ? (
          <Link
            href="/music"
            style={{ color: "var(--accent)", textDecoration: "none" }}
          >
            去选歌
          </Link>
        ) : (
          <span style={{ fontVariantNumeric: "tabular-nums" }}>
            {formatTime(progress)} / {formatTime(duration)}
          </span>
        )}
      </div>

      <input
        type="range"
        min={0}
        max={1000}
        value={Math.round(ratio * 1000)}
        disabled={!current || !duration}
        onChange={(e) => seek(Number(e.target.value) / 1000)}
        aria-label="播放进度"
        style={{ width: "100%", accentColor: "var(--accent)" }}
      />
    </footer>
  );
}

const ctrlBtn: React.CSSProperties = {
  width: "2rem",
  height: "2rem",
  borderRadius: "0.4rem",
  border: "1px solid var(--border)",
  background: "transparent",
  color: "var(--text)",
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "0.75rem",
};
