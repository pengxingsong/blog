"use client";

import {
  CaretRightOutlined,
  EllipsisOutlined,
  HeartOutlined,
  LeftOutlined,
  PauseOutlined,
  RetweetOutlined,
  ShareAltOutlined,
  SoundOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePlayer, type PlayerTrack } from "./player-context";
import styles from "./song-stage.module.css";

type LyricLine = { time: number | null; text: string };

function parseLyrics(raw: string | null): LyricLine[] {
  if (!raw?.trim()) return [];
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const matched = line.match(/^\[(\d+):(\d+)(?:\.(\d+))?\]\s*(.*)$/);
      if (!matched) return { time: null, text: line };
      const frac = matched[3] ? Number(`0.${matched[3]}`) : 0;
      return {
        time: Number(matched[1]) * 60 + Number(matched[2]) + frac,
        text: matched[4] || "…",
      };
    })
    .filter((line) => line.text);
}

function activeLine(lines: LyricLine[], progress: number, duration: number) {
  if (!lines.length) return -1;
  if (lines.some((line) => line.time != null)) {
    let index = 0;
    lines.forEach((line, i) => {
      if (line.time != null && progress + 0.15 >= line.time) index = i;
    });
    return index;
  }
  if (!duration) return 0;
  return Math.min(
    lines.length - 1,
    Math.floor((progress / duration) * lines.length),
  );
}

function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function barsFor(seed: string) {
  let n = 0;
  for (const ch of seed) n = (n * 33 + ch.charCodeAt(0)) % 997;
  return Array.from({ length: 42 }, (_, i) => {
    const v = Math.abs(Math.sin((n + i * 17) * 0.35));
    return 8 + Math.round(v * 26);
  });
}

export function SongStage({
  track,
  lyrics,
  albumTitle,
  albumSlug,
}: {
  track: PlayerTrack;
  lyrics: string | null;
  albumTitle: string;
  albumSlug: string;
}) {
  const player = usePlayer();
  const [tab, setTab] = useState<"play" | "lyrics" | "comments">("play");
  const [queueOpen, setQueueOpen] = useState(false);
  const lineRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const lines = useMemo(() => parseLyrics(lyrics), [lyrics]);
  const isCurrent = player.current?.id === track.id;
  const playing = isCurrent && player.playing;
  const progress = isCurrent ? player.progress : 0;
  const duration = isCurrent && player.duration ? player.duration : 0;
  const active = activeLine(lines, progress, duration);
  const bars = useMemo(() => barsFor(track.id), [track.id]);
  const ratio = duration > 0 ? progress / duration : 0;

  useEffect(() => {
    const node = lineRefs.current[active];
    node?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [active, tab]);

  function ensurePlay() {
    if (isCurrent) player.toggle();
    else player.playTrack(track);
  }

  function seekRatio(next: number) {
    if (!isCurrent) player.playTrack(track);
    window.setTimeout(() => player.seek(next), isCurrent ? 0 : 250);
  }

  const lyricsPane = (
    <div className={styles.lyrics}>
      {lines.length === 0 ? (
        <p className={styles.empty}>这首歌还没有歌词</p>
      ) : (
        lines.map((line, i) => (
          <button
            key={`${i}-${line.text}`}
            ref={(el) => {
              lineRefs.current[i] = el;
            }}
            type="button"
            className={`${styles.line} ${i === active ? styles.lineOn : ""}`}
            onClick={() => {
              if (line.time == null || !duration) return;
              if (!isCurrent) player.playTrack(track);
              const ratioTo = line.time / (duration || line.time);
              window.setTimeout(
                () => player.seek(Math.min(ratioTo, 0.99)),
                isCurrent ? 0 : 250,
              );
            }}
          >
            {line.text}
          </button>
        ))
      )}
    </div>
  );

  return (
    <div className={styles.stage}>
      <header className={styles.top}>
        <span />
        <div className={styles.tabs} role="tablist">
          {(
            [
              ["play", "播放"],
              ["lyrics", "歌词"],
              ["comments", "评论"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              className={`${styles.tab} ${tab === key ? styles.tabOn : ""}`}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className={styles.topActions}>
          <button
            type="button"
            className={styles.iconBtn}
            aria-label="分享"
            onClick={() => {
              void navigator.clipboard?.writeText(window.location.href);
            }}
          >
            <ShareAltOutlined />
          </button>
          <Link href={`/album/${albumSlug}`} className={styles.backBtn}>
            <LeftOutlined />
            返回
          </Link>
        </div>
      </header>

      {tab === "comments" ? (
        <p className={styles.empty}>评论即将推出</p>
      ) : (
        <div className={tab === "lyrics" ? styles.bodyLyrics : styles.body}>
          {tab === "play" ? (
            <div className={styles.playerCol}>
              <div className={styles.deck}>
                <div className={styles.vinylWrap}>
                  <div className={`${styles.vinyl} ${playing ? styles.spin : ""}`}>
                    <div className={styles.label}>
                      {track.coverUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={track.coverUrl} alt="" />
                      ) : null}
                    </div>
                  </div>
                </div>
                <div className={`${styles.arm} ${playing ? styles.armOn : ""}`} />
                <div className={styles.brand}>Listen</div>
              </div>

              <div className={styles.meta}>
                <h1 className={styles.title}>{track.title}</h1>
                <div className={styles.metaActs}>
                  <button type="button" className={styles.ctrl} aria-label="收藏" disabled>
                    <HeartOutlined />
                  </button>
                  <button type="button" className={styles.ctrl} aria-label="更多" disabled>
                    <EllipsisOutlined />
                  </button>
                </div>
                <p className={styles.sub}>
                  {track.artist} · {albumTitle}
                </p>
              </div>

              <div className={styles.waveRow}>
                <span>{formatTime(progress)}</span>
                <div
                  className={styles.wave}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    seekRatio((e.clientX - rect.left) / rect.width);
                  }}
                >
                  {bars.map((h, i) => {
                    const filled = i / bars.length < ratio;
                    return (
                      <i
                        key={i}
                        className={styles.bar}
                        style={{ height: h }}
                      >
                        <span style={{ height: filled ? "100%" : "0%" }} />
                      </i>
                    );
                  })}
                </div>
                <span>{formatTime(duration)}</span>
              </div>

              <div className={styles.controls}>
                <button
                  type="button"
                  className={`${styles.ctrl} ${player.loop ? styles.ctrlOn : ""}`}
                  aria-label="循环"
                  onClick={player.toggleLoop}
                >
                  <RetweetOutlined />
                </button>
                <button type="button" className={styles.ctrl} aria-label="上一首" onClick={player.prev}>
                  <StepBackwardOutlined />
                </button>
                <button type="button" className={styles.playMain} aria-label={playing ? "暂停" : "播放"} onClick={ensurePlay}>
                  {playing ? <PauseOutlined /> : <CaretRightOutlined />}
                </button>
                <button type="button" className={styles.ctrl} aria-label="下一首" onClick={player.next}>
                  <StepForwardOutlined />
                </button>
                <div className={styles.queueWrap}>
                  <button
                    type="button"
                    className={styles.ctrl}
                    aria-label="播放列表"
                    onClick={() => setQueueOpen((v) => !v)}
                  >
                    <UnorderedListOutlined />
                  </button>
                  {queueOpen ? (
                    <div className={styles.queue}>
                      {(player.queue.length ? player.queue : [track]).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          className={`${styles.qItem} ${item.id === player.current?.id ? styles.qItemOn : ""}`}
                          onClick={() => {
                            player.playTrack(item, player.queue.length ? player.queue : [track]);
                            setQueueOpen(false);
                          }}
                        >
                          {item.title}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className={styles.vol}>
                <SoundOutlined />
                <input
                  className={styles.range}
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(player.volume * 100)}
                  aria-label="音量"
                  onChange={(e) => player.setVolume(Number(e.target.value) / 100)}
                  style={{ ["--fill" as string]: `${Math.round(player.volume * 100)}%` }}
                />
              </div>
            </div>
          ) : null}
          {lyricsPane}
        </div>
      )}
    </div>
  );
}
