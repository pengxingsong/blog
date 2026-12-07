import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AdminMenusController } from './admin-menus.controller';
import { MenusController } from './menus.controller';
import { MenusService } from './menus.service';

@Module({
  imports: [AuthModule],
  controllers: [MenusController, AdminMenusController],
  providers: [MenusService],
  exports: [MenusService],
})
export class MenusModule {}
