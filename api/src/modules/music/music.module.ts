import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import {
  AdminMusicController,
  AdminUploadsController,
} from './admin-music.controller';
import { MusicController } from './music.controller';
import { MusicService } from './music.service';

@Module({
  imports: [AuthModule],
  controllers: [
    MusicController,
    AdminMusicController,
    AdminUploadsController,
  ],
  providers: [MusicService],
  exports: [MusicService],
})
export class MusicModule {}
