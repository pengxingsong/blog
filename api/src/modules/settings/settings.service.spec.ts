import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service';
import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  let service: SettingsService;
  const findUnique = jest.fn();

  beforeEach(async () => {
    findUnique.mockReset();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SettingsService,
        {
          provide: PrismaService,
          useValue: {
            siteSetting: {
              findUnique,
              update: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<SettingsService>(SettingsService);
  });

  it('returns public site settings fields', async () => {
    findUnique.mockResolvedValue({
      id: 'default',
      siteName: 'My Blog',
      description: 'Hello',
      defaultTheme: 'tinglizhi-dark',
    });

    await expect(service.getPublic()).resolves.toEqual({
      siteName: 'My Blog',
      description: 'Hello',
      defaultTheme: 'tinglizhi-dark',
    });
  });
});
