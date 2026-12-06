# Task 7 Report: 公开站壳与文章页

## Status

**DONE_WITH_CONCERNS**

## Summary

已实现公开站壳（侧栏 / 顶栏搜索 / 底栏播放占位）与首页、文章库、文章详情页；`lib/api.ts` 在服务端走 `API_INTERNAL_URL`、浏览器走相对 `/api`，带 `credentials: 'include'`。API/DB 不可用时页面返回 200 并展示可见错误态文案。Lint / build 通过。

## Commits

None（按要求未 git commit）。

## What was created / changed

| Path | Notes |
|------|--------|
| `web/lib/api.ts` | `apiGet` / `ApiError` / `resolveApiUrl` / `buildPostsQuery`；类型 `PostSummary` / `PostDetail` / `SiteSettings` |
| `web/components/public/sidebar.tsx` | 推荐、文章库；视频库「即将推出」 |
| `web/components/public/topbar.tsx` | 标题搜索 → `/posts?q=`；主题切换 |
| `web/components/public/player-bar.tsx` | 「还没开始播放」占位，无音频逻辑 |
| `web/components/public/post-list.tsx` | 列表 + 空态 / `StateMessage` 错误态 |
| `web/app/(public)/layout.tsx` | 壳布局；settings 失败回退「内容站」 |
| `web/app/(public)/page.tsx` | 首页推荐 / 最新 |
| `web/app/(public)/posts/page.tsx` | 文章库 + `q` 过滤 |
| `web/app/(public)/posts/[slug]/page.tsx` | 详情；404 / 错误态 |
| `web/app/page.tsx` | **已删除**（改由 `(public)/page.tsx` 提供 `/`） |
| `web/app/globals.css` | 增加 `.sr-only` |

## Tests / verification

| Check | Result |
|-------|--------|
| `pnpm --filter @blog/web lint` | PASS |
| `pnpm --filter @blog/web build` | PASS — routes: `/`、`/posts`、`/posts/[slug]`（dynamic） |
| 生产 `pnpm start` 冒烟（API 未起） | PASS — 各页 200；可见「加载失败」「还没开始播放」「推荐/文章库/即将推出」 |
| 有 seed 文章时首页与详情 / 搜索 | SKIPPED — Postgres / API 本机仍不可用 |

## Concerns / deferred

1. **API + DB 仍不可达**：无法用真实 seed（如 `hello-world`）验证列表/详情/搜索；错误态已覆盖。
2. **正文为纯文本 `pre-wrap`**：seed 含 Markdown，未引入渲染器；后续可加 MD 组件。
3. **顶栏文案写「按标题」**：后端 `q` 实际还搜 summary/content（与 Task 4 API 一致）。
4. **settings 拉取失败静默回退**：侧栏站点名显示「内容站」，不阻断壳渲染。

## Follow-up for next agent / human

```powershell
cd projects/blog
# 先起 DB + migrate + seed + API，再：
pnpm --filter @blog/web dev
# 打开 http://localhost:3000
# 期望：首页见「欢迎来到内容站」；/posts/hello-world 可开；顶栏搜标题过滤
```
