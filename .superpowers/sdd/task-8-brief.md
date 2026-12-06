### Task 8: 管理端登录与 CRUD

**Files:**
- Create: `projects/blog/web/app/(admin)/layout.tsx`
- Create: `projects/blog/web/app/(admin)/admin/login/page.tsx`
- Create: `projects/blog/web/app/(admin)/admin/page.tsx`（仪表盘简版）
- Create: `projects/blog/web/app/(admin)/admin/posts/page.tsx`
- Create: `projects/blog/web/app/(admin)/admin/posts/new/page.tsx`
- Create: `projects/blog/web/app/(admin)/admin/posts/[id]/page.tsx`
- Create: `projects/blog/web/app/(admin)/admin/categories/page.tsx`
- Create: `projects/blog/web/app/(admin)/admin/tags/page.tsx`
- Create: `projects/blog/web/app/(admin)/admin/settings/page.tsx`
- Create: `projects/blog/web/lib/auth.ts`（`apiPost` login/logout、`getMe`）

**Interfaces:**
- Consumes: Auth + admin API
- Produces: 未登录访问 `/admin/*`（除 login）引导登录；登录后可创建/编辑文章并在公开站见到 published

- [ ] **Step 1: login 页提交 `POST /api/auth/login`，成功跳转 `/admin`**

- [ ] **Step 2: admin layout 调 `/api/auth/me`，401 则跳转 login**

- [ ] **Step 3: 文章列表 + 新建/编辑表单（title/slug/summary/content/status/category/tags）**

- [ ] **Step 4: 分类、标签、设置页最小可用表单**

- [ ] **Step 5: 端到端手测**

1. 登录 admin  
2. 新建并发布文章  
3. 公开站可见  
4. 切换主题刷新仍在  
5. logout 后 admin API 401  

---

