import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MenuScope, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';

export type MenuTreeNode = {
  id: string;
  title: string;
  href: string | null;
  scope: MenuScope;
  parentId: string | null;
  sortOrder: number;
  enabled: boolean;
  children: MenuTreeNode[];
};

@Injectable()
export class MenusService {
  constructor(private readonly prisma: PrismaService) {}

  async findPublicTree(): Promise<MenuTreeNode[]> {
    const items = await this.prisma.menuItem.findMany({
      where: { enabled: true, scope: MenuScope.front },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return this.buildTree(items);
  }

  async findAdminTree(scope?: MenuScope): Promise<MenuTreeNode[]> {
    const items = await this.prisma.menuItem.findMany({
      where: scope ? { scope } : undefined,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return this.buildTree(items);
  }

  async create(dto: CreateMenuDto) {
    const scope = dto.scope ?? MenuScope.front;
    if (dto.parentId) {
      const parent = await this.ensureExists(dto.parentId);
      if (parent.scope !== scope) {
        throw new BadRequestException('Parent menu must be in the same scope');
      }
    }
    return this.prisma.menuItem.create({
      data: {
        title: dto.title.trim(),
        href: this.normalizeHref(dto.href),
        scope,
        parentId: dto.parentId || null,
        sortOrder: dto.sortOrder ?? 0,
        enabled: dto.enabled ?? true,
      },
    });
  }

  async update(id: string, dto: UpdateMenuDto) {
    const existing = await this.ensureExists(id);
    const nextScope = dto.scope ?? existing.scope;

    if (dto.parentId !== undefined && dto.parentId !== null) {
      if (dto.parentId === id) {
        throw new BadRequestException('Cannot set parent to self');
      }
      const parent = await this.ensureExists(dto.parentId);
      if (parent.scope !== nextScope) {
        throw new BadRequestException('Parent menu must be in the same scope');
      }
      if (await this.wouldCreateCycle(id, dto.parentId)) {
        throw new BadRequestException('Cannot set parent under own descendant');
      }
    }

    try {
      return await this.prisma.menuItem.update({
        where: { id },
        data: {
          ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
          ...(dto.href !== undefined
            ? { href: this.normalizeHref(dto.href) }
            : {}),
          ...(dto.scope !== undefined ? { scope: dto.scope } : {}),
          ...(dto.parentId !== undefined
            ? { parentId: dto.parentId || null }
            : {}),
          ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
          ...(dto.enabled !== undefined ? { enabled: dto.enabled } : {}),
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Menu item not found');
      }
      throw error;
    }
  }

  async remove(id: string) {
    await this.ensureExists(id);
    const childCount = await this.prisma.menuItem.count({
      where: { parentId: id },
    });
    if (childCount > 0) {
      throw new BadRequestException('Cannot delete menu item with children');
    }
    await this.prisma.menuItem.delete({ where: { id } });
    return { ok: true };
  }

  private buildTree(
    items: Array<{
      id: string;
      title: string;
      href: string | null;
      scope: MenuScope;
      parentId: string | null;
      sortOrder: number;
      enabled: boolean;
    }>,
  ): MenuTreeNode[] {
    const map = new Map<string, MenuTreeNode>();
    for (const item of items) {
      map.set(item.id, { ...item, children: [] });
    }
    const roots: MenuTreeNode[] = [];
    for (const node of map.values()) {
      if (node.parentId && map.has(node.parentId)) {
        map.get(node.parentId)!.children.push(node);
      } else {
        roots.push(node);
      }
    }
    return roots;
  }

  private normalizeHref(href?: string | null): string | null {
    if (href === undefined || href === null) return null;
    const trimmed = href.trim();
    return trimmed.length ? trimmed : null;
  }

  private async ensureExists(id: string) {
    const found = await this.prisma.menuItem.findUnique({ where: { id } });
    if (!found) throw new NotFoundException('Menu item not found');
    return found;
  }

  private async wouldCreateCycle(
    id: string,
    newParentId: string,
  ): Promise<boolean> {
    let current: string | null = newParentId;
    while (current) {
      if (current === id) return true;
      const parent: { parentId: string | null } | null =
        await this.prisma.menuItem.findUnique({
          where: { id: current },
          select: { parentId: true },
        });
      current = parent?.parentId ?? null;
    }
    return false;
  }
}
