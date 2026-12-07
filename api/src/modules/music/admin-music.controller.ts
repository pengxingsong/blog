import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminRoleGuard } from '../auth/guards/admin-role.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateAlbumDto } from './dto/create-album.dto';
import { CreateMusicCategoryDto } from './dto/create-music-category.dto';
import { CreateTrackDto } from './dto/create-track.dto';
import { UpdateAlbumDto } from './dto/update-album.dto';
import { UpdateMusicCategoryDto } from './dto/update-music-category.dto';
import { UpdateTrackDto } from './dto/update-track.dto';
import { MusicService } from './music.service';

@Controller('admin/music')
@UseGuards(JwtAuthGuard, AdminRoleGuard)
export class AdminMusicController {
  constructor(private readonly musicService: MusicService) {}

  @Get('categories')
  listCategories() {
    return this.musicService.listAdminCategories();
  }

  @Post('categories')
  createCategory(@Body() dto: CreateMusicCategoryDto) {
    return this.musicService.createCategory(dto);
  }

  @Patch('categories/:id')
  updateCategory(
    @Param('id') id: string,
    @Body() dto: UpdateMusicCategoryDto,
  ) {
    return this.musicService.updateCategory(id, dto);
  }

  @Delete('categories/:id')
  removeCategory(@Param('id') id: string) {
    return this.musicService.removeCategory(id);
  }

  @Get('albums')
  listAlbums() {
    return this.musicService.listAdminAlbums();
  }

  @Get('albums/:id')
  getAlbum(@Param('id') id: string) {
    return this.musicService.getAdminAlbum(id);
  }

  @Post('albums')
  createAlbum(@Body() dto: CreateAlbumDto) {
    return this.musicService.createAlbum(dto);
  }

  @Patch('albums/:id')
  updateAlbum(@Param('id') id: string, @Body() dto: UpdateAlbumDto) {
    return this.musicService.updateAlbum(id, dto);
  }

  @Delete('albums/:id')
  removeAlbum(@Param('id') id: string) {
    return this.musicService.removeAlbum(id);
  }

  @Get('tracks')
  listTracks(@Query('albumId') albumId?: string) {
    return this.musicService.listAdminTracks(albumId);
  }

  @Post('tracks')
  createTrack(@Body() dto: CreateTrackDto) {
    return this.musicService.createTrack(dto);
  }

  @Patch('tracks/:id')
  updateTrack(@Param('id') id: string, @Body() dto: UpdateTrackDto) {
    return this.musicService.updateTrack(id, dto);
  }

  @Delete('tracks/:id')
  removeTrack(@Param('id') id: string) {
    return this.musicService.removeTrack(id);
  }
}

@Controller('admin/uploads')
@UseGuards(JwtAuthGuard, AdminRoleGuard)
export class AdminUploadsController {
  @Post()
  upload() {
    throw new HttpException(
      'Upload not implemented yet; use external URLs for now',
      HttpStatus.NOT_IMPLEMENTED,
    );
  }
}
