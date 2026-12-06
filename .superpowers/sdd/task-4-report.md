# Task 4 Report: Posts / Categories / Tags / Settings API

## Status

**DONE**

## Summary

在 `@blog/api` 按 TDD 落地公开 + 管理端 Posts / Categories / Tags / Settings API：公开列表仅 `published`，管理端 `JwtAuthGuard` CRUD，发布时补 `publishedAt`。单测用 mock Prisma，不依赖本机 Postgres。

## Commits

None（按要求未 git commit）。建议提交信息：`feat(dev01_blog): add posts categories tags settings api`

## What was created

| Path | Notes |
|------|--------|
| `api/src/modules/posts/**` | 公开 `GET posts` / `GET posts/:slug`；管理 CRUD；`publishedAt` 发布补全 |
| `api/src/modules/categories/**` | 公开列表 + admin POST/PATCH/DELETE |
| `api/src/modules/tags/**` | 公开列表 + admin POST/PATCH/DELETE |
| `api/src/modules/settings/**` | 公开 `GET settings`；admin `PATCH settings` |
| `api/src/app.module.ts` | 接入 Posts / Categories / Tags / Settings modules |
| `api/src/modules/auth/auth.module.ts` | 导出 `JwtAuthGuard` 供 admin 控制器使用 |

## Interfaces

### Public
- `GET /api/posts?q=&category=&tag=` → 仅 `status=published`，含 category + tags 摘要
- `GET /api/posts/:slug` → 仅已发布，否则 404
- `GET /api/categories`、`GET /api/tags`
- `GET /api/settings` → `{ siteName, description, defaultTheme }`

### Admin（均需 `JwtAuthGuard`）
- `GET/POST /api/admin/posts`，`GET/PATCH/DELETE /api/admin/posts/:id`（列表含 draft）
- `POST/PATCH/DELETE /api/admin/categories`（`/:id`）
- `POST/PATCH/DELETE /api/admin/tags`（`/:id`）
- `PATCH /api/admin/settings`

发布规则：`status=published` 且 `publishedAt` 为空时设为 `now()`（create 与 update 均适用）。slug 由客户端传入，唯一冲突 → 409。

## Tests / verification (TDD)

| Step | Command | Result |
|------|---------|--------|
| RED | `pnpm --filter @blog/api test -- posts.service.spec`（仅有 spec） | FAIL — `Cannot find module './posts.service'` |
| GREEN | 实现后同命令 / 全量 | PASS — posts 公开列表过滤 + publish `publishedAt`；categories/tags/settings 各 1 幸福路径 |
| Build | `pnpm --filter @blog/api run build` | PASS |
| All unit | `pnpm --filter @blog/api test` | PASS — 6 suites / 7 tests |
| Curl | `curl http://localhost:3001/api/posts` / `settings` | SKIPPED — API 未运行（连接失败）；可与 Task 5 seed 交错冒烟 |

## Concerns / deferred

1. **无 live DB / curl**：Postgres/API 未起；DONE 以 mock Prisma 单测 + build 为准。
2. **Seed 仍为空**：`GET /api/settings` 在无 `SiteSetting` 行时会 404；需 Task 5 seed `id=default`。
3. **Admin 无单独 GET categories/tags**：brief 仅要求 POST/PATCH/DELETE；公开 GET 已覆盖列表。
4. **Slug 生成**：首期不服务端生成，客户端传 slug。

## Follow-up

1. Task 5 seed 后 curl 冒烟公开 endpoints。
2. 可选提交：`feat(dev01_blog): add posts categories tags settings api`。
