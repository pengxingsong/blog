# Task 6 Report: Next.js 脚手架、代理与主题系统

## Status

**DONE**

## Summary

已用 `create-next-app@15` 创建 `web`（`@blog/web`），配置 `/api` → `API_INTERNAL_URL`（默认 `http://localhost:3001`）rewrite，并实现 `tinglizhi-dark` / `light` CSS 变量主题、`ThemeProvider` + `ThemeSwitcher`，`localStorage` key 为 `blog-theme`。因 create-next-app 实际生成了 Tailwind 模板，已移除 `tailwindcss` / `@tailwindcss/postcss` 与 `postcss.config.mjs`，组件颜色仅使用 `var(--*)`。

## Commits

None（按要求未 git commit）。

## What was created / changed

| Path | Notes |
|------|--------|
| `web/**` | Next.js 15 App Router 脚手架（pnpm workspace `@blog/web`） |
| `web/package.json` | name=`@blog/web`；去掉 Tailwind 依赖 |
| `web/next.config.ts` | `/api/:path*` rewrite → `API_INTERNAL_URL` |
| `web/styles/themes.css` | `tinglizhi-dark` + `light` CSS 变量 |
| `web/lib/theme.ts` | 主题常量 / 校验 / `blog-theme` key |
| `web/components/theme-provider.tsx` | 挂载读 localStorage，写 `dataset.theme` |
| `web/components/theme-switcher.tsx` | 切换并持久化 |
| `web/app/layout.tsx` / `page.tsx` / `globals.css` | 引入主题；页面背景 `var(--bg)` |
| `web/.env.local.example` | `API_INTERNAL_URL=http://localhost:3001` |
| `web/postcss.config.mjs` | 已删除（无 Tailwind） |

## Tests / verification

| Check | Result |
|-------|--------|
| `pnpm --filter @blog/web lint` | PASS |
| `pnpm --filter @blog/web build` | PASS |
| 浏览器 `http://localhost:3000` 打开首页 | PASS（标题「内容站」，暗色默认 pressed） |
| 切换到「浅色」后 `dataset.theme` / `localStorage['blog-theme']` | PASS → `light`；`body` bg `rgb(245, 246, 248)` |
| 刷新后主题仍为浅色 | PASS（浅色 pressed；`dataset.theme` + storage 均为 `light`） |
| `/api/*` rewrite | PASS（请求 `localhost:3000/api/health` 经 Next 代理；后端未起时返回 500，说明 rewrite 已生效） |

## Concerns / deferred

1. **create-next-app 忽略了 `--tailwind=false`**：实际装了 Tailwind，已手动拆除；后续升级脚手架时注意。
2. **首次加载 FOUC**：SSR 默认 `tinglizhi-dark`，若用户存的是 `light`，客户端 hydrate 前可能短暂闪暗色；后续可用 inline blocking script 或 cookie 消除。
3. **默认主题尚未接 settings API**：brief 允许先硬编码 `tinglizhi-dark`，后续再读 `settings.defaultTheme`。
4. **API rewrite 冒烟未到真实 Nest 响应**：本机 API 未在本任务中启动；代理路径已验证。

## Follow-up for next agent / human

```powershell
cd projects/blog
# 可选：复制 env
# copy web\.env.local.example web\.env.local
pnpm --filter @blog/web dev
# 浏览器打开 http://localhost:3000 ，切换主题并刷新确认 blog-theme
# 同时起 API 后可验证 /api/* 同源代理 + Cookie
```
