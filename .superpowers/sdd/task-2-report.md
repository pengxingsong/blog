# Task 2 Report: NestJS + Prisma 模型与迁移

## Status

**DONE_WITH_CONCERNS**

## Summary

在 `projects/blog/api` 完成 `@blog/api` NestJS 脚手架、Prisma schema（User / Post / Category / Tag / PostTag / SiteSetting + Role / PostStatus）、PrismaModule、统一异常过滤器、`main.ts`（cookie-parser、CORS credentials、ValidationPipe、全局前缀 `api`、端口 `3001`）。已复制 `api/.env`，`prisma generate` 成功；因本机 Docker/Postgres 不可用，`prisma migrate dev` 与冒烟启动延期。

## Commits

None（按要求未 git commit）。

## What was created

| Path | Notes |
|------|--------|
| `api/package.json` | `name: @blog/api`；scripts `dev` / `prisma:*`；`prisma.seed` |
| `api/prisma/schema.prisma` | 与 brief 一致 |
| `api/prisma/migrations/20261206145735_init/migration.sql` | 离线用 `migrate diff --from-empty` 生成，供 DB 就绪后 `migrate deploy` |
| `api/prisma/migrations/migration_lock.toml` | postgresql |
| `api/prisma/seed.ts` | 占位（后续任务实现） |
| `api/src/prisma/prisma.service.ts` | `$connect` / `$disconnect` |
| `api/src/prisma/prisma.module.ts` | `@Global()` |
| `api/src/common/filters/http-exception.filter.ts` | `{ code, message, details? }` |
| `api/src/main.ts` | brief 指定行为 |
| `api/.env` | 自 `.env.example` 复制（gitignored） |

## Dependencies

- Runtime: `@prisma/client@6.19.3`, `bcrypt`, `class-validator`, `class-transformer`, `cookie-parser`, `@nestjs/jwt`, `@nestjs/passport`, `passport`, `passport-jwt`
- Dev: `prisma@6.19.3`, `@types/bcrypt`, `@types/cookie-parser`, `@types/passport-jwt`, `tsx`

> 说明：`pnpm add prisma` 曾解析到 Prisma 7/8 RC，与 brief 中带 `url = env("DATABASE_URL")` 的 schema 不兼容，已钉到 **Prisma 6.19.3** 以匹配 exact schema。

## Tests / verification

| Check | Result |
|-------|--------|
| `pnpm run build`（`@blog/api`） | PASS |
| `pnpm prisma generate` | PASS |
| `pnpm prisma migrate dev --name init` | FAIL — `P1001 Can't reach database server at localhost:5432` |
| `pnpm --filter @blog/api dev` + `GET /api` | FAIL — Nest 编译通过，但 `PrismaService.onModuleInit` `$connect` 因 DB 不可达抛错，进程未监听 3001 |

## Concerns / deferred

1. **Docker Desktop / Postgres 不可用**（`docker` 命令不在 PATH）。`migrate dev` 未应用到真实库；已预置 init migration SQL，待 DB 起来后执行：
   ```powershell
   cd projects/blog
   pnpm db:up
   cd api
   pnpm prisma migrate deploy
   # 或: pnpm prisma migrate dev
   pnpm --filter @blog/api dev
   ```
2. **冒烟启动未完成**：无 DB 时 Prisma `$connect` 阻塞 listen；filter / CORS / prefix 代码已就位，需 DB 后再验 `http://localhost:3001/api`（默认 `AppController` 的 `GET /api` 为 200 Hello；未知路径如 `/api/missing` 应返回统一 404 JSON）。
3. Seed 仅为占位，不写入 admin。

## Follow-up for next agent / human

1. 安装并启动 Docker Desktop，确认 `docker compose up -d`（Task 1）使 Postgres 在 `localhost:5432` 可用。
2. 在 `api/` 运行 `pnpm prisma migrate deploy`（或 `migrate dev`）应用 `20261206145735_init`。
3. 再跑 `pnpm --filter @blog/api dev`，确认监听 3001，并用未知路由验证统一错误体。
