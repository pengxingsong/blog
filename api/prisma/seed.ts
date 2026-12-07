import { PrismaClient, PostStatus, Role } from '@prisma/client';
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

  const menuCount = await prisma.menuItem.count();
  let menuSeeded = false;
  if (menuCount === 0) {
    const articles = await prisma.menuItem.create({
      data: { title: '文章', href: null, sortOrder: 0, enabled: true },
    });
    await prisma.menuItem.create({
      data: {
        title: '随笔',
        href: '/posts?tag=notes',
        parentId: articles.id,
        sortOrder: 0,
        enabled: true,
      },
    });

    const media = await prisma.menuItem.create({
      data: { title: '媒体', href: null, sortOrder: 1, enabled: true },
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
          parentId: media.id,
          sortOrder: child.sortOrder,
          enabled: true,
        },
      });
    }
    menuSeeded = true;
  } else {
    await prisma.menuItem.updateMany({
      where: { title: '歌曲库', href: null },
      data: { href: '/music' },
    });
  }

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
