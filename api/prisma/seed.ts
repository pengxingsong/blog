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

  console.log('Seed complete:', {
    admin: admin.email,
    category: category.slug,
    tags: [tagTech.slug, tagNotes.slug],
    posts: [
      { slug: publishedPost.slug, status: publishedPost.status },
      { slug: draftPost.slug, status: draftPost.status },
    ],
    siteSetting: 'default',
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
