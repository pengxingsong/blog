import { MenuScope, PrismaClient, PostStatus, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error(
      'SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set in the environment',
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      name: '管理员',
      role: Role.admin,
    },
    create: {
      email,
      passwordHash,
      name: '管理员',
      role: Role.admin,
    },
  });

  const category = await prisma.category.upsert({
    where: { slug: 'general' },
    update: { name: '综合' },
    create: {
      name: '综合',
      slug: 'general',
    },
  });

  const tagTech = await prisma.tag.upsert({
    where: { slug: 'tech' },
    update: { name: '技术' },
    create: {
      name: '技术',
      slug: 'tech',
    },
  });

  const tagNotes = await prisma.tag.upsert({
    where: { slug: 'notes' },
    update: { name: '随笔' },
    create: {
      name: '随笔',
      slug: 'notes',
    },
  });

  const publishedPost = await prisma.post.upsert({
    where: { slug: 'hello-world' },
    update: {
      title: '欢迎来到内容站',
      summary: '第一篇已发布文章，介绍站点与主题。',
      content:
        '# 欢迎\n\n这是一篇已发布的示例文章。你可以在管理后台编辑它，或继续撰写新内容。\n',
      status: PostStatus.published,
      publishedAt: new Date('2026-01-01T00:00:00.000Z'),
      authorId: admin.id,
      categoryId: category.id,
    },
    create: {
      title: '欢迎来到内容站',
      slug: 'hello-world',
      summary: '第一篇已发布文章，介绍站点与主题。',
      content:
        '# 欢迎\n\n这是一篇已发布的示例文章。你可以在管理后台编辑它，或继续撰写新内容。\n',
      status: PostStatus.published,
      publishedAt: new Date('2026-01-01T00:00:00.000Z'),
      authorId: admin.id,
      categoryId: category.id,
    },
  });

  const draftPost = await prisma.post.upsert({
    where: { slug: 'draft-notes' },
    update: {
      title: '草稿：写作备忘',
      summary: '尚未发布的草稿示例。',
      content: '# 草稿\n\n这篇内容仍为草稿，不会出现在公开列表中。\n',
      status: PostStatus.draft,
      publishedAt: null,
      authorId: admin.id,
      categoryId: category.id,
    },
    create: {
      title: '草稿：写作备忘',
      slug: 'draft-notes',
      summary: '尚未发布的草稿示例。',
      content: '# 草稿\n\n这篇内容仍为草稿，不会出现在公开列表中。\n',
      status: PostStatus.draft,
      publishedAt: null,
      authorId: admin.id,
      categoryId: category.id,
    },
  });

  await prisma.postTag.deleteMany({
    where: {
      postId: { in: [publishedPost.id, draftPost.id] },
    },
  });

  await prisma.postTag.createMany({
    data: [
      { postId: publishedPost.id, tagId: tagTech.id },
      { postId: publishedPost.id, tagId: tagNotes.id },
      { postId: draftPost.id, tagId: tagNotes.id },
    ],
  });

  await prisma.siteSetting.upsert({
    where: { id: 'default' },
    update: {
      siteName: '内容站',
      description: '个人内容与随笔',
      defaultTheme: 'tinglizhi-dark',
    },
    create: {
      id: 'default',
      siteName: '内容站',
      description: '个人内容与随笔',
      defaultTheme: 'tinglizhi-dark',
    },
  });

  const frontMenuCount = await prisma.menuItem.count({
    where: { scope: MenuScope.front },
  });
  let menuSeeded = false;
  if (frontMenuCount === 0) {
    const articles = await prisma.menuItem.create({
      data: {
        title: '文章',
        href: null,
        scope: MenuScope.front,
        sortOrder: 0,
        enabled: true,
      },
    });
    await prisma.menuItem.create({
      data: {
        title: '随笔',
        href: '/posts?tag=notes',
        scope: MenuScope.front,
        parentId: articles.id,
        sortOrder: 0,
        enabled: true,
      },
    });

    const media = await prisma.menuItem.create({
      data: {
        title: '媒体',
        href: null,
        scope: MenuScope.front,
        sortOrder: 1,
        enabled: true,
      },
    });
    const mediaChildren = [
      { title: '歌曲库', href: '/music', sortOrder: 0 },
      { title: '视频库', href: null, sortOrder: 1 },
      { title: '资源库', href: null, sortOrder: 2 },
      { title: '吉他谱', href: null, sortOrder: 3 },
    ];
    for (const child of mediaChildren) {
      await prisma.menuItem.create({
        data: {
          title: child.title,
          href: child.href,
          scope: MenuScope.front,
          parentId: media.id,
          sortOrder: child.sortOrder,
          enabled: true,
        },
      });
    }
    menuSeeded = true;
  } else {
    await prisma.menuItem.updateMany({
      where: { title: '歌曲库', href: null, scope: MenuScope.front },
      data: { href: '/music' },
    });
  }

  const adminMenuCount = await prisma.menuItem.count({
    where: { scope: MenuScope.admin },
  });
  if (adminMenuCount === 0) {
    const adminMenus = [
      { title: '仪表盘', href: '/admin', sortOrder: 0 },
      { title: '文章', href: '/admin/posts', sortOrder: 1 },
      { title: '分类', href: '/admin/categories', sortOrder: 2 },
      { title: '标签', href: '/admin/tags', sortOrder: 3 },
      { title: '前台菜单管理', href: '/admin/menus/front', sortOrder: 4 },
      { title: '后台菜单管理', href: '/admin/menus/admin', sortOrder: 5 },
      { title: '歌曲库', href: '/admin/music/albums', sortOrder: 6 },
      { title: '音乐分类', href: '/admin/music/categories', sortOrder: 7 },
      { title: '曲目', href: '/admin/music/tracks', sortOrder: 8 },
      { title: '设置', href: '/admin/settings', sortOrder: 9 },
    ];
    for (const item of adminMenus) {
      await prisma.menuItem.create({
        data: {
          title: item.title,
          href: item.href,
          scope: MenuScope.admin,
          sortOrder: item.sortOrder,
          enabled: true,
        },
      });
    }
    menuSeeded = true;
  }

  // 将旧「菜单管理」拆成前台/后台两项，并整理排序
  const legacyMenus = await prisma.menuItem.findMany({
    where: {
      scope: MenuScope.admin,
      OR: [
        { href: '/admin/menus' },
        {
          title: '菜单管理',
          href: { notIn: ['/admin/menus/front', '/admin/menus/admin'] },
        },
      ],
    },
  });
  if (legacyMenus.length > 0) {
    for (const legacy of legacyMenus) {
      await prisma.menuItem.delete({ where: { id: legacy.id } });
    }
    menuSeeded = true;
  }

  const ensureAdminNav = async (
    title: string,
    href: string,
    sortOrder: number,
  ) => {
    const existing = await prisma.menuItem.findFirst({
      where: { scope: MenuScope.admin, href },
    });
    if (existing) {
      await prisma.menuItem.update({
        where: { id: existing.id },
        data: { title, sortOrder, enabled: true },
      });
      return;
    }
    await prisma.menuItem.create({
      data: {
        title,
        href,
        scope: MenuScope.admin,
        sortOrder,
        enabled: true,
      },
    });
    menuSeeded = true;
  };

  await ensureAdminNav('前台菜单管理', '/admin/menus/front', 4);
  await ensureAdminNav('后台菜单管理', '/admin/menus/admin', 5);
  await ensureAdminNav('歌曲库', '/admin/music/albums', 6);
  await ensureAdminNav('音乐分类', '/admin/music/categories', 7);
  await ensureAdminNav('曲目', '/admin/music/tracks', 8);
  await ensureAdminNav('设置', '/admin/settings', 9);

  const musicCategoryCount = await prisma.musicCategory.count();
  let musicSeeded = false;
  if (musicCategoryCount === 0) {
    const studio = await prisma.musicCategory.create({
      data: {
        name: '录音室版',
        slug: 'studio',
        sortOrder: 0,
        enabled: true,
      },
    });
    const live = await prisma.musicCategory.create({
      data: {
        name: '现场版本',
        slug: 'live',
        sortOrder: 1,
        enabled: true,
      },
    });
    await prisma.musicCategory.create({
      data: {
        name: '翻唱及其他',
        slug: 'covers',
        sortOrder: 2,
        enabled: true,
      },
    });

    const audio1 =
      'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
    const audio2 =
      'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3';
    const audio3 =
      'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3';

    const albumA = await prisma.album.create({
      data: {
        title: '示例录音室专辑',
        slug: 'demo-studio',
        artist: '示例艺人',
        coverUrl: 'https://picsum.photos/seed/blog-album-studio/600/600',
        description: '用于验证歌曲库列表与播放器的示例专辑。',
        categoryId: studio.id,
        releaseYear: 2024,
        sortOrder: 0,
        published: true,
        enabled: true,
      },
    });
    await prisma.track.createMany({
      data: [
        {
          albumId: albumA.id,
          title: '晨光',
          slug: 'chen-guang',
          artist: '示例艺人',
          audioUrl: audio1,
          coverUrl: albumA.coverUrl,
          trackNo: 1,
          durationSec: 372,
          enabled: true,
        },
        {
          albumId: albumA.id,
          title: '晚风',
          slug: 'wan-feng',
          artist: '示例艺人',
          audioUrl: audio2,
          coverUrl: albumA.coverUrl,
          trackNo: 2,
          durationSec: 354,
          enabled: true,
        },
      ],
    });

    const albumB = await prisma.album.create({
      data: {
        title: '示例现场专辑',
        slug: 'demo-live',
        artist: '示例艺人',
        coverUrl: 'https://picsum.photos/seed/blog-album-live/600/600',
        description: '现场版本示例，含可播外链音频。',
        categoryId: live.id,
        releaseYear: 2025,
        sortOrder: 1,
        published: true,
        enabled: true,
      },
    });
    await prisma.track.createMany({
      data: [
        {
          albumId: albumB.id,
          title: '开场曲 Live',
          slug: 'opening-live',
          artist: '示例艺人',
          audioUrl: audio3,
          coverUrl: albumB.coverUrl,
          trackNo: 1,
          durationSec: 390,
          enabled: true,
        },
        {
          albumId: albumB.id,
          title: '安可',
          slug: 'encore',
          artist: '示例艺人',
          audioUrl: audio1,
          coverUrl: albumB.coverUrl,
          trackNo: 2,
          durationSec: 372,
          enabled: true,
        },
      ],
    });

    const albumC = await prisma.album.create({
      data: {
        title: '示例单曲集',
        slug: 'demo-singles',
        artist: '示例艺人',
        coverUrl: 'https://picsum.photos/seed/blog-album-singles/600/600',
        description: '第三张示例专辑。',
        categoryId: studio.id,
        releaseYear: 2023,
        sortOrder: 2,
        published: true,
        enabled: true,
      },
    });
    await prisma.track.create({
      data: {
        albumId: albumC.id,
        title: '旅途',
        slug: 'lv-tu',
        artist: '示例艺人',
        audioUrl: audio2,
        coverUrl: albumC.coverUrl,
        trackNo: 1,
        durationSec: 354,
        enabled: true,
      },
    });

    musicSeeded = true;
  }

  const demoLyrics: Record<string, string> = {
    'chen-guang': `[00:00.00]晨光
[00:08.00]飞机飞过 天空之城
[00:16.00]落雨下的 黄昏的我们
[00:24.00]此刻我在 异乡的夜里
[00:32.00]感觉着你 忽明忽暗
[00:40.00]我想回到过去
[00:48.00]把窗打开 让风进来
[00:56.00]城市还在 慢慢醒来
[01:04.00]你说别急 天亮就好
[01:12.00]我就站在 光的旁边`,
    'wan-feng': `[00:00.00]晚风
[00:10.00]晚风把灯火吹斜
[00:18.00]街口还有未散的人
[00:26.00]我把歌放到最小
[00:34.00]只留给自己听完
[00:42.00]如果明天还下雨
[00:50.00]就再把这句唱一遍`,
    'opening-live': `[00:00.00]开场
[00:12.00]大家好 今晚开始
[00:20.00]第一首歌送给现场
[00:28.00]灯光暗下来之前
[00:36.00]请把手机收进口袋
[00:44.00]我们一起唱`,
    encore: `[00:00.00]安可
[00:10.00]还没走的人
[00:18.00]再留一首
[00:26.00]唱到散场灯亮
[00:34.00]谢谢你们
[00:42.00]下次见`,
    'lv-tu': `[00:00.00]旅途
[00:10.00]车票在口袋里折过一次
[00:18.00]窗外的山一层层退去
[00:26.00]我不知道终点叫什么
[00:34.00]只知道还要再走一站
[00:42.00]旅途本身就是回答`,
  };
  for (const [slug, lyrics] of Object.entries(demoLyrics)) {
    await prisma.track.updateMany({
      where: { slug, lyrics: null },
      data: { lyrics },
    });
  }

  console.log('Seed complete:', {
    admin: admin.email,
    category: category.slug,
    tags: [tagTech.slug, tagNotes.slug],
    posts: [
      { slug: publishedPost.slug, status: publishedPost.status },
      { slug: draftPost.slug, status: draftPost.status },
    ],
    siteSetting: 'default',
    menusSeeded: menuSeeded,
    musicSeeded,
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
