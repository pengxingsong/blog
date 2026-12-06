### Task 4: Posts / Categories / Tags / Settings API

**Files:**
- Create: `projects/blog/api/src/modules/posts/**`
- Create: `projects/blog/api/src/modules/categories/**`
- Create: `projects/blog/api/src/modules/tags/**`
- Create: `projects/blog/api/src/modules/settings/**`
- Test: 各 service 至少 1 个关键路径单测（公开列表只返回 `published`）

**Interfaces:**
- Consumes: `JwtAuthGuard`；Prisma models
- Produces（公开）:
  - `GET /api/posts?q=&category=&tag=` → 仅 `published`，含 category/tags 摘要
  - `GET /api/posts/:slug`
  - `GET /api/categories`、`GET /api/tags`
  - `GET /api/settings` → `{ siteName, description, defaultTheme }`
- Produces（管理，均需 JwtAuthGuard）:
  - `POST/PATCH/DELETE /api/admin/posts`（列表可用 `GET /api/admin/posts` 含 draft）
  - `POST/PATCH/DELETE /api/admin/categories`
  - `POST/PATCH/DELETE /api/admin/tags`
  - `PATCH /api/admin/settings`

DTO 字段与 schema 对齐；`slug` 可由 title 生成（latin/拼音简化：首期允许客户端传 slug，服务端校验唯一）。

- [ ] **Step 1: 单测「公开列表过滤 draft」**（先红后绿）

- [ ] **Step 2: 实现 posts 公开 + admin CRUD**

发布时若 `status=published` 且 `publishedAt` 空，则设 `publishedAt = now()`。

- [ ] **Step 3: categories / tags / settings 同上**

- [ ] **Step 4: 用 curl 冒烟（需先有 seed，可与 Task 5 交错）**

```powershell
curl http://localhost:3001/api/posts
curl http://localhost:3001/api/settings
```

Expected: JSON 数组/对象，非 500。

---

