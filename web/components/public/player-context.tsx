"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export type PlayerTrack = {
  id: string;
  title: string;
  slug: string;
  artist: string;
  audioUrl: string | null;
  coverUrl: string | null;
};

type PlayerContextValue = {
  queue: PlayerTrack[];
  current: PlayerTrack | null;
  index: number;
  playing: boolean;
  progress: number;
  duration: number;
  volume: number;
  loop: boolean;
  playTrack: (track: PlayerTrack, queue?: PlayerTrack[]) => void;
  playQueue: (tracks: PlayerTrack[], startIndex?: number) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seek: (ratio: number) => void;
  setVolume: (v: number) => void;
  toggleLoop: () => void;
  error: string | null;
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

function withAudio(tracks: PlayerTrack[]) {
  return tracks.filter((t) => Boolean(t.audioUrl?.trim()));
}

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const queueLenRef = useRef(0);
  const loopRef = useRef(false);
  const [queue, setQueue] = useState<PlayerTrack[]>([]);
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.85);
  const [loop, setLoop] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const current = index >= 0 && index < queue.length ? queue[index] : null;
  queueLenRef.current = queue.length;
  loopRef.current = loop;

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    audio.volume = 0.85;
    audioRef.current = audio;

    const onTime = () => setProgress(audio.currentTime || 0);
    const onMeta = () => setDuration(audio.duration || 0);
    const onEnded = () => {
      if (loopRef.current) {
        audio.currentTime = 0;
        void audio.play().catch(() => setPlaying(false));
        return;
      }
      setIndex((i) => {
        if (i < 0) return i;
        if (i + 1 < queueLenRef.current) {
          setPlaying(true);
          return i + 1;
        }
        setPlaying(false);
        return i;
      });
    };
    const onError = () => {
      setError("音频加载失败");
      setPlaying(false);
    };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !current) return;

    if (!current.audioUrl) {
      setError("该曲目暂无音频");
      setPlaying(false);
      return;
    }

    setError(null);
    if (audio.src !== current.audioUrl) {
      audio.src = current.audioUrl;
      audio.load();
      setProgress(0);
    }

    if (playing) {
      void audio.play().catch(() => {
        setError("无法播放（可能被浏览器拦截或外链不可用）");
        setPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [current, playing]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const playQueue = useCallback((tracks: PlayerTrack[], startIndex = 0) => {
    const playable = withAudio(tracks);
    if (!playable.length) {
      setError("队列中没有可播放曲目");
      setPlaying(false);
      return;
    }
    const wanted = tracks[startIndex];
    const mapped = wanted
      ? playable.findIndex((t) => t.id === wanted.id)
      : 0;
    setQueue(playable);
    setIndex(mapped >= 0 ? mapped : 0);
    setPlaying(true);
    setError(null);
  }, []);

  const playTrack = useCallback(
    (track: PlayerTrack, nextQueue?: PlayerTrack[]) => {
      if (nextQueue?.length) {
        const playable = withAudio(nextQueue);
        const idx = playable.findIndex((t) => t.id === track.id);
        if (idx >= 0) {
          setQueue(playable);
          setIndex(idx);
          setPlaying(true);
          setError(null);
          return;
        }
      }
      if (!track.audioUrl?.trim()) {
        setError("该曲目暂无音频");
        return;
      }
      setQueue([track]);
      setIndex(0);
      setPlaying(true);
      setError(null);
    },
    [],
  );

  const toggle = useCallback(() => {
    if (!current) return;
    if (!current.audioUrl) {
      setError("该曲目暂无音频");
      return;
    }
    setPlaying((p) => !p);
  }, [current]);

  const next = useCallback(() => {
    setIndex((i) => {
      if (i < 0 || i + 1 >= queue.length) return i;
      setPlaying(true);
      return i + 1;
    });
  }, [queue.length]);

  const prev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setProgress(0);
      return;
    }
    setIndex((i) => {
      if (i <= 0) return i;
      setPlaying(true);
      return i - 1;
    });
  }, []);

  const seek = useCallback(
    (ratio: number) => {
      const audio = audioRef.current;
      if (!audio || !duration) return;
      const nextTime = Math.min(Math.max(ratio, 0), 1) * duration;
      audio.currentTime = nextTime;
      setProgress(nextTime);
    },
    [duration],
  );

  const setVolume = useCallback((v: number) => {
    setVolumeState(Math.min(Math.max(v, 0), 1));
  }, []);

  const toggleLoop = useCallback(() => {
    setLoop((v) => !v);
  }, []);

  const value = useMemo<PlayerContextValue>(
    () => ({
      queue,
      current,
      index,
      playing,
      progress,
      duration,
      volume,
      loop,
      playTrack,
      playQueue,
      toggle,
      next,
      prev,
      seek,
      setVolume,
      toggleLoop,
      error,
    }),
    [
      queue,
      current,
      index,
      playing,
      progress,
      duration,
      volume,
      loop,
      playTrack,
      playQueue,
      toggle,
      next,
      prev,
      seek,
      setVolume,
      toggleLoop,
      error,
    ],
  );

  return (
    <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) {
    throw new Error("usePlayer must be used within PlayerProvider");
  }
  return ctx;
}
