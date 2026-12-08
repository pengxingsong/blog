import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { MenuScope } from '@prisma/client';
import { AdminRoleGuard } from '../auth/guards/admin-role.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { MenusService } from './menus.service';

@Controller('admin/menus')
@UseGuards(JwtAuthGuard, AdminRoleGuard)
export class AdminMenusController {
  constructor(private readonly menusService: MenusService) {}

  @Get()
  findAll(@Query('scope') scope?: string) {
    const normalized =
      scope === MenuScope.admin || scope === MenuScope.front
        ? scope
        : undefined;
    return this.menusService.findAdminTree(normalized);
  }

  @Post()
  create(@Body() dto: CreateMenuDto) {
    return this.menusService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateMenuDto) {
    return this.menusService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.menusService.remove(id);
  }
}
