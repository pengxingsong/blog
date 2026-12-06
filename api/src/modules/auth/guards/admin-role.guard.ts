import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import type { CurrentUserPayload } from '../auth.service';

@Injectable()
export class AdminRoleGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<{ user?: CurrentUserPayload }>();
    if (request.user?.role !== Role.admin) {
      throw new ForbiddenException('Admin role required');
    }
    return true;
  }
}
