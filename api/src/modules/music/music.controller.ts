import { Controller, Get, Param, Query } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { MusicService } from './music.service';

class ListAlbumsQuery {
  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(48)
  pageSize?: number = 24;
}

@Controller('music')
export class MusicController {
  constructor(private readonly musicService: MusicService) {}

  @Get('categories')
  listCategories() {
    return this.musicService.listPublicCategories();
  }

  @Get('albums')
  listAlbums(@Query() query: ListAlbumsQuery) {
    return this.musicService.listPublicAlbums({
      category: query.category,
      page: query.page ?? 1,
      pageSize: query.pageSize ?? 24,
    });
  }

  @Get('albums/:slug')
  getAlbum(@Param('slug') slug: string) {
    return this.musicService.getPublicAlbum(slug);
  }

  @Get('tracks/:slug')
  getTrack(@Param('slug') slug: string) {
    return this.musicService.getPublicTrack(slug);
  }
}
