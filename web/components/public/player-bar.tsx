"use client";

import Link from "next/link";
import { usePlayer } from "./player-context";
import styles from "./player-bar.module.css";

function IconLoop() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M17 1l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3 11V9a4 4 0 0 1 4-4h14"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M7 23l-4-4 4-4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 13v2a4 4 0 0 1-4 4H3"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconPrev() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M6 6h2v12H6V6zm3.5 6l8.5 6V6l-8.5 6z" />
    </svg>
  );
}

function IconNext() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M16 6h2v12h-2V6zM5 18l8.5-6L5 6v12z" />
    </svg>
  );
}

function IconPlay() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M8 5v14l11-7L8 5z" />
    </svg>
  );
}

function IconPause() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M6 5h4v14H6V5zm8 0h4v14h-4V5z" />
    </svg>
  );
}

function IconHeart() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 21s-6.7-4.35-9.33-7.4C.7 11.35 1.1 7.9 3.7 6.2c1.9-1.25 4.35-.85 5.85.85L12 9.35l2.45-2.3c1.5-1.7 3.95-2.1 5.85-.85 2.6 1.7 3 5.15 1.03 7.4C18.7 16.65 12 21 12 21z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconVolume({ muted }: { muted?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 10v4h3l4 3V7L7 10H4z" fill="currentColor" />
      {!muted ? (
        <>
          <path
            d="M16 9.5a4 4 0 0 1 0 5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M18.5 7a7 7 0 0 1 0 10"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </>
      ) : (
        <path
          d="M16 10l4 4m0-4l-4 4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

function IconDisc() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" />
    </svg>
  );
}

export function PlayerBar() {
  const {
    current,
    playing,
    progress,
    duration,
    volume,
    loop,
    toggle,
    next,
    prev,
    seek,
    setVolume,
    toggleLoop,
    error,
  } = usePlayer();

  const progressRatio = duration > 0 ? progress / duration : 0;
  const muted = volume <= 0.001;

  return (
    <div className={styles.dock} role="region" aria-label="播放器">
      {error ? <div className={styles.error}>{error}</div> : null}

      {!current ? (
        <div className={`${styles.capsule} ${styles.idle}`}>
          <div className={styles.idleLeft}>
            <span className={styles.disc}>
              <IconDisc />
            </span>
            <div className={styles.idleText}>
              <span className={styles.idleTitle}>还没开始播放</span>
              <span className={styles.idleSub}>选首喜欢的，开始听吧</span>
            </div>
          </div>
          <Link href="/music" className={styles.pickLink}>
            去选歌
          </Link>
        </div>
      ) : (
        <div className={styles.capsule}>
          <div className={styles.controls}>
            <button
              type="button"
              className={`${styles.iconBtn} ${loop ? styles.iconBtnActive : ""}`}
              aria-label={loop ? "关闭单曲循环" : "单曲循环"}
              aria-pressed={loop}
              onClick={toggleLoop}
            >
              <IconLoop />
            </button>
            <button
              type="button"
              className={styles.iconBtn}
              aria-label="上一首"
              onClick={prev}
            >
              <IconPrev />
            </button>
            <button
              type="button"
              className={styles.iconBtn}
              aria-label={playing ? "暂停" : "播放"}
              onClick={toggle}
            >
              {playing ? <IconPause /> : <IconPlay />}
            </button>
            <button
              type="button"
              className={styles.iconBtn}
              aria-label="下一首"
              onClick={next}
            >
              <IconNext />
            </button>
          </div>

          <div className={styles.meta}>
            {current.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className={styles.cover} src={current.coverUrl} alt="" />
            ) : (
              <span className={styles.coverFallback}>♪</span>
            )}
            <div className={styles.metaText}>
              <Link href={`/song/${current.slug}`} className={styles.title}>
                {current.title}
              </Link>
              <span className={styles.artist}>{current.artist}</span>
            </div>
          </div>

          <div className={styles.right}>
            <span className={styles.badge}>普通</span>
            <button
              type="button"
              className={styles.iconBtn}
              aria-label="收藏（即将推出）"
              disabled
              title="收藏即将推出"
            >
              <IconHeart />
            </button>
            <button
              type="button"
              className={styles.iconBtn}
              aria-label={muted ? "取消静音" : "静音"}
              onClick={() => setVolume(muted ? 0.85 : 0)}
            >
              <IconVolume muted={muted} />
            </button>
            <div className={styles.sliderWrap}>
              <input
                className={styles.range}
                type="range"
                min={0}
                max={1000}
                value={Math.round(progressRatio * 1000)}
                disabled={!duration}
                onChange={(e) => seek(Number(e.target.value) / 1000)}
                aria-label="播放进度"
                style={
                  {
                    ["--fill" as string]: `${Math.round(progressRatio * 100)}%`,
                  } as React.CSSProperties
                }
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
