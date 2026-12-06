# Task 9 Report: 收尾核对与规范回灌（轻量）

## Status

**DONE_WITH_CONCERNS**

## Summary

按设计 §7 写了短验收表；README 改为原生 PG / Docker 双路径并写明默认管理员与 BOM 注意；回灌 BlogWeb/BlogApi 规范（rewrite、Cookie、`blog-theme`、Prisma）；设计说明状态改为「已落地骨架」。未 git commit。未写最终技术文档（brief Step 3 仅在用户要求时）。

## Commits

None（按要求未 git commit）。

## Files updated

| Path | Notes |
|------|--------|
| `projects/aidevelop/proj/dev01_blog/ai-doc/验收记录_20261206.md` | §7 短验收表 + 实际状态 |
| `projects/blog/README.md` | 原生 PG / compose、端口、admin 账号、BOM、rewrite/Cookie |
| `projects/aidevelop/wiki/standard/BlogWebProj开发规范.md` | 目录、theme、`/api` rewrite、`credentials`、`blog_token` |
| `projects/aidevelop/wiki/standard/BlogApiProj开发规范.md` | 模块、JWT Cookie、Prisma/BOM、seed 约定 |
| `projects/aidevelop/proj/dev01_blog/ai-doc/dev01_blog_设计说明_20261206.md` | 状态「已落地骨架」；本地 PG 表述 |
| `projects/blog/.superpowers/sdd/progress.md` | Task 8/9 进度补记 |
| `projects/blog/.superpowers/sdd/task-9-report.md` | 本报告 |

## Verification notes

- 本机 PG：表齐全；种子 `admin@example.com`、published/draft posts、`SiteSetting` 已存在；`migration.sql` 无 BOM（首字节 `-- C`）。
- Web `http://localhost:3000` 可达（200）；本会话 API `3001` 未起（超时），故登录/发布端到端标 PARTIAL。
- 主题刷新持久化沿用 Task 6 PASS。

## Concerns / deferred

1. **端到端手测未在本任务重跑**：DB/seed 已好，但 API 进程未起，登录→发布→公开可见仍标 PARTIAL。
2. **Docker 不可用**：仅文档说明；compose 未实测。
3. **最终技术文档 / CR**：brief 可选，用户未要求，未写。

## Follow-up

```powershell
cd projects/blog
pnpm dev
# http://localhost:3000/admin/login — admin@example.com / admin123456
# 登录 → 发布 → 公开站可见 → 主题刷新 → logout 后 admin API 401
```

## Final-review fixes

整分支 review 重要项修复（未 git commit）。

### What changed

1. **API 启动加载 `api/.env`** — 安装 `@nestjs/config`，在 `AppModule` 中 `ConfigModule.forRoot({ isGlobal: true, envFilePath: [join(__dirname,'..','.env'), join(process.cwd(),'.env')] })`，使 `pnpm --filter @blog/api dev` 无需 shell 预导出即可读到 `DATABASE_URL` / `JWT_SECRET`。
2. **`web/.gitignore`** — `.env*` 后增加 `!.env.example`、`!.env.local.example`，example 文件可提交（已确认 `git add -n web/.env.local.example` 可 add）。
3. **`HttpExceptionFilter`** — 非 `HttpException` 与 ≥500 响应统一返回固定文案 `Internal server error`，不再泄露 `Error.message`；4xx 仍保留详情 / validation details。
4. **Admin 写路由角色校验** — 新增轻量 `AdminRoleGuard`（`role === Role.admin`），挂到 `admin/posts|categories|tags|settings` 控制器（与 `JwtAuthGuard` 并用）。

### Files changed

| Path | Notes |
|------|--------|
| `api/package.json` / lockfile | 依赖 `@nestjs/config` |
| `api/src/app.module.ts` | ConfigModule.forRoot envFilePath |
| `api/src/common/filters/http-exception.filter.ts` | 500/unknown 固定消息 |
| `api/src/modules/auth/guards/admin-role.guard.ts` | 新建 |
| `api/src/modules/posts/admin-posts.controller.ts` | Jwt + AdminRole |
| `api/src/modules/categories/admin-categories.controller.ts` | Jwt + AdminRole |
| `api/src/modules/tags/admin-tags.controller.ts` | Jwt + AdminRole |
| `api/src/modules/settings/admin-settings.controller.ts` | Jwt + AdminRole |
| `web/.gitignore` | un-ignore `.env*.example` |

### Test commands run

```powershell
cd projects/blog
pnpm --filter @blog/api add @nestjs/config
pnpm --filter @blog/api build   # PASS
pnpm --filter @blog/api test    # 6 suites / 7 tests PASS
git add -n -- web/.env.local.example   # addable (not ignored)
```

Skipped (follow-ups): homepage featured split, markdown renderer, FOUC.
