### Task 1: Monorepo 脚手架与 Postgres

**Files:**
- Create: `projects/blog/pnpm-workspace.yaml`
- Create: `projects/blog/package.json`
- Create: `projects/blog/docker-compose.yml`
- Create: `projects/blog/.gitignore`
- Create: `projects/blog/.env.example`
- Modify: `projects/blog/README.md`

**Interfaces:**
- Consumes: 无
- Produces: 可 `docker compose up -d` 的 Postgres；workspace 可安装子包

- [ ] **Step 1: 写入 pnpm workspace**

`projects/blog/pnpm-workspace.yaml`:

```yaml
packages:
  - "web"
  - "api"
```

`projects/blog/package.json`:

```json
{
  "name": "blog",
  "private": true,
  "scripts": {
    "dev:api": "pnpm --filter @blog/api dev",
    "dev:web": "pnpm --filter @blog/web dev",
    "dev": "pnpm -r --parallel --filter @blog/api --filter @blog/web dev",
    "db:up": "docker compose up -d",
    "db:down": "docker compose down"
  },
  "packageManager": "pnpm@9.15.0"
}
```

- [ ] **Step 2: docker-compose 与 ignore**

`projects/blog/docker-compose.yml`:

```yaml
services:
  db:
    image: postgres:16-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: blog
      POSTGRES_PASSWORD: blog
      POSTGRES_DB: blog
    volumes:
      - blog_pg:/var/lib/postgresql/data

volumes:
  blog_pg:
```

`projects/blog/.gitignore`:

```
node_modules
.next
dist
.env
.env.local
*.log
coverage
```

`projects/blog/.env.example`:

```
# api
DATABASE_URL=postgresql://blog:blog@localhost:5432/blog?schema=public
JWT_SECRET=change-me-in-local-dev
JWT_EXPIRES_IN=7d
API_PORT=3001
CORS_ORIGIN=http://localhost:3000
COOKIE_NAME=blog_token

# seed admin
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=admin123456

# web（写到 web/.env.local 时用）
# 浏览器走同源 /api 代理时可不设公开基址；服务端可选用
API_INTERNAL_URL=http://localhost:3001
```

- [ ] **Step 3: 重写 README 联调步骤**

`projects/blog/README.md` 至少包含：

1. `pnpm install`（在 blog 根，Task 2/6 建好子包后）
2. `pnpm db:up`
3. `pnpm --filter @blog/api prisma:migrate` 与 `prisma:seed`
4. `pnpm dev` 或分别 `dev:api` / `dev:web`
5. 打开 `http://localhost:3000`；管理端 `/admin`

- [ ] **Step 4: 启动并确认 Postgres**

```powershell
cd projects/blog
docker compose up -d
docker compose ps
```

Expected: `db` 状态 Up；端口 5432。

- [ ] **Step 5: 建议提交（等用户明确要求再执行）**

建议 message：`chore(dev01_blog): add monorepo workspace and postgres compose`

---

