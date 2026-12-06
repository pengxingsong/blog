# Task 8 Report: 管理端登录与 CRUD

## Status

**DONE_WITH_CONCERNS**

## Summary

已实现管理端登录、layout `me` 鉴权、文章 CRUD、分类/标签/设置最小表单；所有 auth/admin fetch 使用 `credentials: 'include'`。Lint / build 通过；本机 Postgres 认证失败，端到端登录与发布冒烟未跑通。

## Commits

None（按要求未 git commit）。

## What was created / changed

| Path | Notes |
|------|--------|
| `web/lib/api.ts` | 增加 `apiPost` / `apiPatch` / `apiDelete`；统一错误解析 |
| `web/lib/auth.ts` | 再导出 `apiPost`；`login` / `logout` / `getMe` / `isUnauthorized` |
| `web/components/admin/admin-shell.tsx` | 侧栏导航；非 login 调 `/api/auth/me`，401 → `/admin/login`；logout |
| `web/components/admin/admin-form-styles.ts` | 管理端表单/表格样式 |
| `web/components/admin/post-form.tsx` | 文章表单（title/slug/summary/content/status/category/tags） |
| `web/app/(admin)/layout.tsx` | 挂载 `AdminShell` |
| `web/app/(admin)/admin/login/page.tsx` | `POST /api/auth/login`，成功跳转 `/admin`（支持 `?next=`） |
| `web/app/(admin)/admin/page.tsx` | 仪表盘简版 |
| `web/app/(admin)/admin/posts/page.tsx` | 列表 + 删除 |
| `web/app/(admin)/admin/posts/new/page.tsx` | 新建 |
| `web/app/(admin)/admin/posts/[id]/page.tsx` | 编辑 |
| `web/app/(admin)/admin/categories/page.tsx` | 分类 CRUD |
| `web/app/(admin)/admin/tags/page.tsx` | 标签 CRUD |
| `web/app/(admin)/admin/settings/page.tsx` | 站点名/描述/默认主题 |

## Tests / verification

| Check | Result |
|-------|--------|
| `pnpm --filter @blog/web lint` | PASS |
| `pnpm --filter @blog/web build` | PASS — routes include `/admin`、`/admin/login`、`/admin/posts`、`/admin/posts/new`、`/admin/posts/[id]`、`/admin/categories`、`/admin/tags`、`/admin/settings` |
| 生产 `next start -p 3010` 冒烟 | PASS — 上述 admin 路由均 200 |
| `prisma migrate deploy` / `db seed` | FAIL — `P1000` Authentication failed（`blog:blog@localhost:5432/blog` 凭证与本机 Postgres 不匹配） |
| e2e：登录 → 发布 → 公开站可见 → 主题刷新 → logout 后 admin API 401 | SKIPPED — DB/API 不可用 |

## Concerns / deferred

1. **Postgres 凭证不匹配**：端口 5432 可达，但 `.env` 中 `blog/blog` 无法认证；无法 seed / 起 API 做完整手测。
2. **主题持久化手测未做**：公开站主题切换依赖既有 Task 6 实现；本任务未在浏览器验证「刷新仍在」。
3. **编辑保存用 `alert`**：最小可用；后续可换成页内 toast。
4. **已登录访问 `/admin/login`**：不会自动跳仪表盘（非 brief 硬性要求）。

## Follow-up for next agent / human

```powershell
cd projects/blog
# 修正 DATABASE_URL / 创建角色与库后：
pnpm --filter @blog/api exec prisma migrate deploy
pnpm --filter @blog/api exec prisma db seed
pnpm dev
# 打开 http://localhost:3000/admin/login
# admin@example.com / admin123456
# 新建并发布文章 → 公开站可见；logout 后 /api/admin/posts 应 401
```
