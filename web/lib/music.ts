export type MusicCategory = {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  enabled: boolean;
};

export type AlbumSummary = {
  id: string;
  title: string;
  slug: string;
  artist: string;
  coverUrl: string | null;
  description: string | null;
  releaseYear: number | null;
  sortOrder: number;
  enabled: boolean;
  published: boolean;
  category: { id: string; name: string; slug: string } | null;
};

export type TrackItem = {
  id: string;
  albumId: string;
  title: string;
  slug: string;
  artist: string | null;
  audioUrl: string | null;
  coverUrl: string | null;
  lyrics: string | null;
  trackNo: number;
  durationSec: number | null;
  enabled: boolean;
};

export type AlbumDetail = AlbumSummary & {
  tracks: TrackItem[];
};

export type TrackDetail = TrackItem & {
  album: {
    id: string;
    title: string;
    slug: string;
    artist: string;
    coverUrl: string | null;
  };
};

export type AlbumListResponse = {
  items: AlbumSummary[];
  total: number;
  page: number;
  pageSize: number;
  trackTotal: number;
};

export function toPlayerTrack(
  track: Pick<
    TrackItem,
    "id" | "title" | "slug" | "artist" | "audioUrl" | "coverUrl"
  >,
  fallbackArtist: string,
  fallbackCover?: string | null,
) {
  return {
    id: track.id,
    title: track.title,
    slug: track.slug,
    artist: track.artist || fallbackArtist,
    audioUrl: track.audioUrl,
    coverUrl: track.coverUrl || fallbackCover || null,
  };
}
