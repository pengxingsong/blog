import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getPublic() {
    const settings = await this.prisma.siteSetting.findUnique({
      where: { id: 'default' },
    });
    if (!settings) {
      throw new NotFoundException('Settings not found');
    }
    return {
      siteName: settings.siteName,
      description: settings.description,
      defaultTheme: settings.defaultTheme,
    };
  }

  async update(dto: UpdateSettingsDto) {
    try {
      const settings = await this.prisma.siteSetting.update({
        where: { id: 'default' },
        data: dto,
      });
      return {
        siteName: settings.siteName,
        description: settings.description,
        defaultTheme: settings.defaultTheme,
      };
    } catch {
      throw new NotFoundException('Settings not found');
    }
  }
}
