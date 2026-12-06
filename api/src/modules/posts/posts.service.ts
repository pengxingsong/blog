import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PostStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { ListPostsQueryDto } from './dto/list-posts.query.dto';
import { UpdatePostDto } from './dto/update-post.dto';

const postInclude = {
  category: { select: { id: true, name: true, slug: true } },
  tags: {
    include: {
      tag: { select: { id: true, name: true, slug: true } },
    },
  },
} satisfies Prisma.PostInclude;

type PostWithRelations = Prisma.PostGetPayload<{ include: typeof postInclude }>;

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  private mapPost(post: PostWithRelations) {
    return {
      ...post,
      tags: post.tags.map((pt) => pt.tag),
    };
  }

  private publishedWhere(query: ListPostsQueryDto = {}): Prisma.PostWhereInput {
    const where: Prisma.PostWhereInput = { status: PostStatus.published };

    if (query.q?.trim()) {
      const q = query.q.trim();
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { summary: { contains: q, mode: 'insensitive' } },
        { content: { contains: q, mode: 'insensitive' } },
      ];
    }

    if (query.category?.trim()) {
      where.category = { slug: query.category.trim() };
    }

    if (query.tag?.trim()) {
      where.tags = { some: { tag: { slug: query.tag.trim() } } };
    }

    return where;
  }

  async findPublished(query: ListPostsQueryDto = {}) {
    const posts = await this.prisma.post.findMany({
      where: this.publishedWhere(query),
      include: postInclude,
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
    });
    return posts.map((p) => this.mapPost(p));
  }

  async findPublishedBySlug(slug: string) {
    const post = await this.prisma.post.findUnique({
      where: { slug },
      include: postInclude,
    });
    if (!post || post.status !== PostStatus.published) {
      throw new NotFoundException('Post not found');
    }
    return this.mapPost(post);
  }

  async findAllAdmin() {
    const posts = await this.prisma.post.findMany({
      include: postInclude,
      orderBy: { updatedAt: 'desc' },
    });
    return posts.map((p) => this.mapPost(p));
  }

  async findOneAdmin(id: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: postInclude,
    });
    if (!post) {
      throw new NotFoundException('Post not found');
    }
    return this.mapPost(post);
  }

  async create(dto: CreatePostDto, authorId: string) {
    const status = dto.status ?? PostStatus.draft;
    const publishedAt =
      status === PostStatus.published ? new Date() : null;

    try {
      const post = await this.prisma.post.create({
        data: {
          title: dto.title,
          slug: dto.slug,
          summary: dto.summary,
          content: dto.content,
          coverUrl: dto.coverUrl,
          status,
          publishedAt,
          authorId,
          categoryId: dto.categoryId,
          tags: dto.tagIds?.length
            ? {
                create: dto.tagIds.map((tagId) => ({ tagId })),
              }
            : undefined,
        },
        include: postInclude,
      });
      return this.mapPost(post);
    } catch (error) {
      this.rethrowUnique(error);
    }
  }

  async update(id: string, dto: UpdatePostDto) {
    const existing = await this.prisma.post.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Post not found');
    }

    const nextStatus = dto.status ?? existing.status;
    let publishedAt = existing.publishedAt;
    if (nextStatus === PostStatus.published && !publishedAt) {
      publishedAt = new Date();
    }

    const data: Prisma.PostUpdateInput = {
      title: dto.title,
      slug: dto.slug,
      summary: dto.summary === undefined ? undefined : dto.summary,
      content: dto.content,
      coverUrl: dto.coverUrl === undefined ? undefined : dto.coverUrl,
      status: dto.status,
      publishedAt,
      category:
        dto.categoryId === undefined
          ? undefined
          : dto.categoryId === null
            ? { disconnect: true }
            : { connect: { id: dto.categoryId } },
    };

    try {
      const post = await this.prisma.$transaction(async (tx) => {
        if (dto.tagIds) {
          await tx.postTag.deleteMany({ where: { postId: id } });
          if (dto.tagIds.length) {
            await tx.postTag.createMany({
              data: dto.tagIds.map((tagId) => ({ postId: id, tagId })),
            });
          }
        }

        return tx.post.update({
          where: { id },
          data,
          include: postInclude,
        });
      });
      return this.mapPost(post);
    } catch (error) {
      this.rethrowUnique(error);
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.post.delete({ where: { id } });
      return { ok: true };
    } catch {
      throw new NotFoundException('Post not found');
    }
  }

  private rethrowUnique(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException('Slug already exists');
    }
    throw error;
  }
}
