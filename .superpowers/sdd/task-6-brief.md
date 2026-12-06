### Task 6: Next.js 脚手架、代理与主题系统

**Files:**
- Create: `projects/blog/web/**`（`create-next-app`）
- Create: `projects/blog/web/next.config.ts`（rewrite）
- Create: `projects/blog/web/styles/themes.css`
- Create: `projects/blog/web/lib/theme.ts`
- Create: `projects/blog/web/components/theme-provider.tsx`
- Create: `projects/blog/web/components/theme-switcher.tsx`
- Create: `projects/blog/web/.env.local.example`

**Interfaces:**
- Consumes: Nest `/api/*`
- Produces: `document.documentElement.dataset.theme`；`localStorage` key `blog-theme`；组件只用 `var(--*)`

- [ ] **Step 1: 创建 Next app**

```powershell
cd projects/blog
pnpm dlx create-next-app@15 web --typescript --eslint --app --src-dir=false --tailwind=false --import-alias "@/*" --use-pnpm --turbopack
```

将 `web/package.json` name 改为 `@blog/web`。

- [ ] **Step 2: next.config rewrite**

```ts
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.API_INTERNAL_URL ?? 'http://localhost:3001'}/api/:path*`,
      },
    ];
  },
};
export default nextConfig;
```

这样浏览器请求 `http://localhost:3000/api/...` 同源，Cookie 可带上。

- [ ] **Step 3: themes.css**

至少定义：

```css
:root, [data-theme="tinglizhi-dark"] {
  --bg: #0f1115;
  --surface: #1a1d24;
  --text: #e8eaed;
  --muted: #9aa0a6;
  --accent: #3dbeb6;
  --border: #2a2f3a;
  --radius: 16px;
}
[data-theme="light"] {
  --bg: #f5f6f8;
  --surface: #ffffff;
  --text: #1a1d24;
  --muted: #5f6368;
  --accent: #2a9d96;
  --border: #e2e5eb;
  --radius: 16px;
}
```

色值可按参考站微调，但必须走变量。

- [ ] **Step 4: ThemeProvider + Switcher**

- 挂载时读 `localStorage.getItem('blog-theme')`，否则可先用 `tinglizhi-dark`（后续可用 settings.defaultTheme）
- Switcher 切换 `tinglizhi-dark` | `light` 并持久化

- [ ] **Step 5: 根 layout 引入主题；页面背景 `var(--bg)`**

浏览器打开 `http://localhost:3000`，切换主题后刷新仍保持。

---

