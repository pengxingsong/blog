import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service';
import { TagsService } from './tags.service';

describe('TagsService', () => {
  let service: TagsService;
  const findMany = jest.fn();

  beforeEach(async () => {
    findMany.mockReset();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TagsService,
        {
          provide: PrismaService,
          useValue: {
            tag: {
              findMany,
              create: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<TagsService>(TagsService);
  });

  it('lists all tags', async () => {
    const rows = [{ id: '1', name: 'Nest', slug: 'nest' }];
    findMany.mockResolvedValue(rows);

    await expect(service.findAll()).resolves.toEqual(rows);
    expect(findMany).toHaveBeenCalled();
  });
});
