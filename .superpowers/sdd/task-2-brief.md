### Task 2: NestJS + Prisma 模型与迁移

**Files:**
- Create: `projects/blog/api/package.json` 及 Nest 标准入口（可用 `nest new` 后改名 `@blog/api`，或手写最小结构）
- Create: `projects/blog/api/prisma/schema.prisma`
- Create: `projects/blog/api/src/prisma/prisma.service.ts`
- Create: `projects/blog/api/src/prisma/prisma.module.ts`
- Create: `projects/blog/api/src/common/filters/http-exception.filter.ts`
- Create: `projects/blog/api/src/main.ts`（enable CORS credentials、cookie-parser）

**Interfaces:**
- Consumes: `DATABASE_URL`
- Produces: Prisma models `User` `Post` `Category` `Tag` `SiteSetting`；全局异常过滤器输出统一错误体

- [ ] **Step 1: 初始化 api 包**

在 `projects/blog`：

```powershell
pnpm dlx @nestjs/cli@11 new api --package-manager pnpm --skip-git --strict
```

将 `api/package.json` 的 `name` 改为 `@blog/api`；加入依赖：

```powershell
cd projects/blog/api
pnpm add @prisma/client bcrypt class-validator class-transformer cookie-parser
pnpm add -D prisma @types/bcrypt @types/cookie-parser
pnpm add @nestjs/jwt @nestjs/passport passport passport-jwt
pnpm add -D @types/passport-jwt
```

scripts 增加：

```json
"prisma:migrate": "prisma migrate dev",
"prisma:seed": "prisma db seed",
"prisma:generate": "prisma generate"
```

`package.json` 增加：

```json
"prisma": {
  "seed": "tsx prisma/seed.ts"
}
```

并 `pnpm add -D tsx`。

- [ ] **Step 2: 写入 schema.prisma**

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  admin
  editor
}

enum PostStatus {
  draft
  published
}

model User {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String
  name         String
  role         Role     @default(admin)
  posts        Post[]
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model Category {
  id    String @id @default(cuid())
  name  String
  slug  String @unique
  posts Post[]
}

model Tag {
  id    String @id @default(cuid())
  name  String
  slug  String @unique
  posts PostTag[]
}

model Post {
  id          String     @id @default(cuid())
  title       String
  slug        String     @unique
  summary     String?
  content     String
  coverUrl    String?
  status      PostStatus @default(draft)
  publishedAt DateTime?
  authorId    String
  author      User       @relation(fields: [authorId], references: [id])
  categoryId  String?
  category    Category?  @relation(fields: [categoryId], references: [id])
  tags        PostTag[]
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}

model PostTag {
  postId String
  tagId  String
  post   Post @relation(fields: [postId], references: [id], onDelete: Cascade)
  tag    Tag  @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([postId, tagId])
}

model SiteSetting {
  id           String @id @default("default")
  siteName     String
  description  String @default("")
  defaultTheme String @default("tinglizhi-dark")
}
```

- [ ] **Step 3: PrismaModule + 统一异常过滤**

`HttpExceptionFilter` 将 `HttpException` 与未知错误映射为：

```ts
{ code: string; message: string; details?: unknown }
```

`main.ts` 要点：

```ts
app.use(cookieParser());
app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
app.useGlobalFilters(new HttpExceptionFilter());
app.enableCors({
  origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
  credentials: true,
});
app.setGlobalPrefix('api');
await app.listen(process.env.API_PORT ?? 3001);
```

注意：全局前缀 `api` 后，Nest 路由为 `/api/...`，与 Next rewrite 对齐。

- [ ] **Step 4: 复制 env 并迁移**

```powershell
Copy-Item projects\blog\.env.example projects\blog\api\.env
cd projects\blog\api
pnpm prisma migrate dev --name init
pnpm prisma generate
```

Expected: 迁移成功，无 error。

- [ ] **Step 5: 冒烟启动**

```powershell
pnpm --filter @blog/api dev
```

Expected: 监听 3001；访问 `http://localhost:3001/api` 可 404 JSON（有统一结构）而非崩溃。

---

