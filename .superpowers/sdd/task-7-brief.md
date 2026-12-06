### Task 7: 公开站壳与文章页

**Files:**
- Create: `projects/blog/web/app/(public)/layout.tsx`
- Create: `projects/blog/web/components/public/sidebar.tsx`
- Create: `projects/blog/web/components/public/topbar.tsx`
- Create: `projects/blog/web/components/public/player-bar.tsx`
- Create: `projects/blog/web/app/(public)/page.tsx`（首页精选/最新）
- Create: `projects/blog/web/app/(public)/posts/page.tsx`（文章库）
- Create: `projects/blog/web/app/(public)/posts/[slug]/page.tsx`
- Create: `projects/blog/web/lib/api.ts`（`fetch('/api/...')`，`credentials: 'include'`）

**Interfaces:**
- Consumes: `GET /api/posts` `GET /api/posts/:slug` `GET /api/settings`
- Produces: 侧栏导航（推荐、文章库；视频库可「即将推出」）；顶栏搜索（q 查询标题）；底栏占位文案「还没开始播放」类；无音频逻辑

- [ ] **Step 1: `lib/api.ts` 封装**

```ts
export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(path, { credentials: 'include', cache: 'no-store' });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? res.statusText);
  }
  return res.json();
}
```

服务端组件同样请求 `http://localhost:3000/api/...` 或直接 `API_INTERNAL_URL`（二选一写死在计划实现里：**服务端用 `API_INTERNAL_URL`，客户端用相对 `/api`**）。

- [ ] **Step 2: 布局壳三件套 + 首页拉取 published 列表**

- [ ] **Step 3: 文章库 + 详情；空态与错误态可见文案**

- [ ] **Step 4: 手动验证** 有 seed 文章时首页与详情可打开；搜索过滤标题。

---

