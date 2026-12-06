# Task 5 Report: Seed 管理员与示例内容

## Status

**DONE_WITH_CONCERNS**

## Summary

已用完整实现替换 `api/prisma/seed.ts` 占位：从环境变量读取 `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`，`bcrypt.hash(password, 10)` 写入 1 admin；并 upsert 1 category、2 tags、2 posts（1 published / 1 draft）、`SiteSetting`（`id=default`，`defaultTheme=tinglizhi-dark`，`siteName=内容站`）。因本机 Postgres 仍不可达（`localhost:5432` / Docker 不在 PATH），`migrate deploy` 与 `prisma:seed` 均未实际写入数据。

## Commits

None（按要求未 git commit）。

## What was created / changed

| Path | Notes |
|------|--------|
| `api/prisma/seed.ts` | 完整 seed（替换占位）；upsert 幂等；关联 PostTag |

### Seed 数据约定

| 实体 | 关键字段 |
|------|----------|
| User | `email`/`password` ← env；`name=管理员`；`role=admin` |
| Category | `slug=general`，`name=综合` |
| Tags | `tech` / `notes` |
| Posts | `hello-world`（published）+ `draft-notes`（draft）；作者=admin；分类=general |
| SiteSetting | `id=default`，`defaultTheme=tinglizhi-dark`，`siteName=内容站` |

## Tests / verification

| Check | Result |
|-------|--------|
| `api/.env` 含 SEED_ADMIN_* | PASS（Task 2 已有） |
| `pnpm prisma migrate deploy` | FAIL — `P1001 Can't reach database server at localhost:5432` |
| `pnpm prisma:seed` | FAIL — 同 P1001（seed 脚本已启动并读到 env，在首次 DB 写入失败） |
| login / `/api/auth/me` curl | SKIPPED — 无 DB、API 未跑 seed |

## Concerns / deferred

1. **Postgres / Docker 仍不可用**：与 Task 2–4 相同；seed 未落库。
2. **登录冒烟未做**：需 DB + migrate + seed + API 运行后再验 brief 中的 curl。

## Follow-up for next agent / human

```powershell
cd projects/blog
pnpm db:up
cd api
pnpm prisma migrate deploy
pnpm prisma:seed
# 再启动 API 后：
# curl login + /api/auth/me（email/password 见 api/.env）
```
