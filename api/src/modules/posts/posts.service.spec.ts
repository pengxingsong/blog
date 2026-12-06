import { Test, TestingModule } from '@nestjs/testing';
import { PostStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { PostsService } from './posts.service';

describe('PostsService', () => {
  let service: PostsService;
  const findMany = jest.fn();
  const findUnique = jest.fn();
  const create = jest.fn();
  const update = jest.fn();
  const deleteFn = jest.fn();
  const deleteMany = jest.fn();
  const createMany = jest.fn();
  const $transaction = jest.fn();

  beforeEach(async () => {
    findMany.mockReset();
    findUnique.mockReset();
    create.mockReset();
    update.mockReset();
    deleteFn.mockReset();
    deleteMany.mockReset();
    createMany.mockReset();
    $transaction.mockReset();
    $transaction.mockImplementation(
      async (fn: (tx: unknown) => Promise<unknown>) =>
        fn({
          postTag: { deleteMany, createMany },
          post: { update },
        }),
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostsService,
        {
          provide: PrismaService,
          useValue: {
            post: {
              findMany,
              findUnique,
              create,
              update,
              delete: deleteFn,
            },
            $transaction,
          },
        },
      ],
    }).compile();

    service = module.get<PostsService>(PostsService);
  });

  it('public list filters to published only (excludes draft)', async () => {
    findMany.mockResolvedValue([]);

    await service.findPublished();

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ status: 'published' }),
      }),
    );
    expect(findMany.mock.calls[0][0].where.status).toBe('published');
    expect(findMany.mock.calls[0][0].where.status).not.toBe('draft');
  });

  it('sets publishedAt when publishing a draft without publishedAt', async () => {
    findUnique.mockResolvedValue({
      id: 'post-1',
      status: PostStatus.draft,
      publishedAt: null,
    });
    update.mockResolvedValue({
      id: 'post-1',
      status: PostStatus.published,
      publishedAt: new Date(),
      tags: [],
      category: null,
    });

    await service.update('post-1', { status: PostStatus.published });

    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: PostStatus.published,
          publishedAt: expect.any(Date),
        }),
      }),
    );
  });
});
