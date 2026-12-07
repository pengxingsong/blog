import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAlbumDto } from './dto/create-album.dto';
import { CreateMusicCategoryDto } from './dto/create-music-category.dto';
import { CreateTrackDto } from './dto/create-track.dto';
import { UpdateAlbumDto } from './dto/update-album.dto';
import { UpdateMusicCategoryDto } from './dto/update-music-category.dto';
import { UpdateTrackDto } from './dto/update-track.dto';

const albumPublicInclude = {
  category: { select: { id: true, name: true, slug: true } },
} satisfies Prisma.AlbumInclude;

const albumDetailInclude = {
  category: { select: { id: true, name: true, slug: true } },
  tracks: {
    where: { enabled: true },
    orderBy: [{ trackNo: 'asc' }, { createdAt: 'asc' }],
  },
} satisfies Prisma.AlbumInclude;

const trackDetailInclude = {
  album: {
    select: {
      id: true,
      title: true,
      slug: true,
      artist: true,
      coverUrl: true,
    },
  },
} satisfies Prisma.TrackInclude;

@Injectable()
export class MusicService {
  constructor(private readonly prisma: PrismaService) {}

  listPublicCategories() {
    return this.prisma.musicCategory.findMany({
      where: { enabled: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  listAdminCategories() {
    return this.prisma.musicCategory.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async createCategory(dto: CreateMusicCategoryDto) {
    try {
      return await this.prisma.musicCategory.create({
        data: {
          name: dto.name.trim(),
          slug: dto.slug.trim(),
          sortOrder: dto.sortOrder ?? 0,
          enabled: dto.enabled ?? true,
        },
      });
    } catch (error) {
      this.rethrowUnique(error, 'Category slug already exists');
    }
  }

  async updateCategory(id: string, dto: UpdateMusicCategoryDto) {
    await this.ensureCategory(id);
    try {
      return await this.prisma.musicCategory.update({
        where: { id },
        data: {
          ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
          ...(dto.slug !== undefined ? { slug: dto.slug.trim() } : {}),
          ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
          ...(dto.enabled !== undefined ? { enabled: dto.enabled } : {}),
        },
      });
    } catch (error) {
      this.rethrowUnique(error, 'Category slug already exists');
    }
  }

  async removeCategory(id: string) {
    await this.ensureCategory(id);
    const albumCount = await this.prisma.album.count({
      where: { categoryId: id },
    });
    if (albumCount > 0) {
      throw new BadRequestException(
        'Cannot delete category while albums still reference it',
      );
    }
    await this.prisma.musicCategory.delete({ where: { id } });
    return { ok: true };
  }

  async listPublicAlbums(opts: {
    category?: string;
    page: number;
    pageSize: number;
  }) {
    const where: Prisma.AlbumWhereInput = {
      enabled: true,
      published: true,
    };
    if (opts.category) {
      where.category = { slug: opts.category, enabled: true };
    }

    const [items, total, trackStats] = await Promise.all([
      this.prisma.album.findMany({
        where,
        include: albumPublicInclude,
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        skip: (opts.page - 1) * opts.pageSize,
        take: opts.pageSize,
      }),
      this.prisma.album.count({ where }),
      this.prisma.track.count({
        where: {
          enabled: true,
          album: where,
        },
      }),
    ]);

    return {
      items,
      total,
      page: opts.page,
      pageSize: opts.pageSize,
      trackTotal: trackStats,
    };
  }

  listAdminAlbums() {
    return this.prisma.album.findMany({
      include: {
        category: { select: { id: true, name: true, slug: true } },
        _count: { select: { tracks: true } },
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async getPublicAlbum(slug: string) {
    const album = await this.prisma.album.findFirst({
      where: { slug, enabled: true, published: true },
      include: albumDetailInclude,
    });
    if (!album) throw new NotFoundException('Album not found');
    return album;
  }

  async getAdminAlbum(id: string) {
    const album = await this.prisma.album.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        tracks: { orderBy: [{ trackNo: 'asc' }, { createdAt: 'asc' }] },
      },
    });
    if (!album) throw new NotFoundException('Album not found');
    return album;
  }

  async createAlbum(dto: CreateAlbumDto) {
    if (dto.categoryId) await this.ensureCategory(dto.categoryId);
    try {
      return await this.prisma.album.create({
        data: {
          title: dto.title.trim(),
          slug: dto.slug.trim(),
          artist: dto.artist.trim(),
          coverUrl: this.normalizeOptional(dto.coverUrl),
          description: this.normalizeOptional(dto.description),
          categoryId: dto.categoryId || null,
          releaseYear: dto.releaseYear ?? null,
          sortOrder: dto.sortOrder ?? 0,
          enabled: dto.enabled ?? true,
          published: dto.published ?? true,
        },
        include: albumPublicInclude,
      });
    } catch (error) {
      this.rethrowUnique(error, 'Album slug already exists');
    }
  }

  async updateAlbum(id: string, dto: UpdateAlbumDto) {
    await this.ensureAlbum(id);
    if (dto.categoryId) await this.ensureCategory(dto.categoryId);
    try {
      return await this.prisma.album.update({
        where: { id },
        data: {
          ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
          ...(dto.slug !== undefined ? { slug: dto.slug.trim() } : {}),
          ...(dto.artist !== undefined ? { artist: dto.artist.trim() } : {}),
          ...(dto.coverUrl !== undefined
            ? { coverUrl: this.normalizeOptional(dto.coverUrl) }
            : {}),
          ...(dto.description !== undefined
            ? { description: this.normalizeOptional(dto.description) }
            : {}),
          ...(dto.categoryId !== undefined
            ? { categoryId: dto.categoryId || null }
            : {}),
          ...(dto.releaseYear !== undefined
            ? { releaseYear: dto.releaseYear }
            : {}),
          ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
          ...(dto.enabled !== undefined ? { enabled: dto.enabled } : {}),
          ...(dto.published !== undefined ? { published: dto.published } : {}),
        },
        include: albumPublicInclude,
      });
    } catch (error) {
      this.rethrowUnique(error, 'Album slug already exists');
    }
  }

  async removeAlbum(id: string) {
    await this.ensureAlbum(id);
    await this.prisma.album.delete({ where: { id } });
    return { ok: true };
  }

  listAdminTracks(albumId?: string) {
    return this.prisma.track.findMany({
      where: albumId ? { albumId } : undefined,
      include: {
        album: { select: { id: true, title: true, slug: true } },
      },
      orderBy: [{ trackNo: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async getPublicTrack(slug: string) {
    const track = await this.prisma.track.findFirst({
      where: {
        slug,
        enabled: true,
        album: { enabled: true, published: true },
      },
      include: trackDetailInclude,
    });
    if (!track) throw new NotFoundException('Track not found');
    return track;
  }

  async createTrack(dto: CreateTrackDto) {
    await this.ensureAlbum(dto.albumId);
    try {
      return await this.prisma.track.create({
        data: {
          albumId: dto.albumId,
          title: dto.title.trim(),
          slug: dto.slug.trim(),
          artist: this.normalizeOptional(dto.artist),
          audioUrl: this.normalizeOptional(dto.audioUrl),
          coverUrl: this.normalizeOptional(dto.coverUrl),
          lyrics: this.normalizeOptional(dto.lyrics),
          trackNo: dto.trackNo ?? 1,
          durationSec: dto.durationSec ?? null,
          enabled: dto.enabled ?? true,
        },
        include: trackDetailInclude,
      });
    } catch (error) {
      this.rethrowUnique(error, 'Track slug already exists');
    }
  }

  async updateTrack(id: string, dto: UpdateTrackDto) {
    await this.ensureTrack(id);
    if (dto.albumId) await this.ensureAlbum(dto.albumId);
    try {
      return await this.prisma.track.update({
        where: { id },
        data: {
          ...(dto.albumId !== undefined ? { albumId: dto.albumId } : {}),
          ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
          ...(dto.slug !== undefined ? { slug: dto.slug.trim() } : {}),
          ...(dto.artist !== undefined
            ? { artist: this.normalizeOptional(dto.artist) }
            : {}),
          ...(dto.audioUrl !== undefined
            ? { audioUrl: this.normalizeOptional(dto.audioUrl) }
            : {}),
          ...(dto.coverUrl !== undefined
            ? { coverUrl: this.normalizeOptional(dto.coverUrl) }
            : {}),
          ...(dto.lyrics !== undefined
            ? { lyrics: this.normalizeOptional(dto.lyrics) }
            : {}),
          ...(dto.trackNo !== undefined ? { trackNo: dto.trackNo } : {}),
          ...(dto.durationSec !== undefined
            ? { durationSec: dto.durationSec }
            : {}),
          ...(dto.enabled !== undefined ? { enabled: dto.enabled } : {}),
        },
        include: trackDetailInclude,
      });
    } catch (error) {
      this.rethrowUnique(error, 'Track slug already exists');
    }
  }

  async removeTrack(id: string) {
    await this.ensureTrack(id);
    await this.prisma.track.delete({ where: { id } });
    return { ok: true };
  }

  private normalizeOptional(value?: string | null) {
    if (value === undefined || value === null) return null;
    const trimmed = value.trim();
    return trimmed.length ? trimmed : null;
  }

  private async ensureCategory(id: string) {
    const found = await this.prisma.musicCategory.findUnique({ where: { id } });
    if (!found) throw new NotFoundException('Category not found');
    return found;
  }

  private async ensureAlbum(id: string) {
    const found = await this.prisma.album.findUnique({ where: { id } });
    if (!found) throw new NotFoundException('Album not found');
    return found;
  }

  private async ensureTrack(id: string) {
    const found = await this.prisma.track.findUnique({ where: { id } });
    if (!found) throw new NotFoundException('Track not found');
    return found;
  }

  private rethrowUnique(error: unknown, message: string): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException(message);
    }
    throw error;
  }
}
