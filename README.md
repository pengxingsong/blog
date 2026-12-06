# blog

个人博客系统（pnpm monorepo：`web` + `api` + PostgreSQL）。

## 本地联调

在仓库根目录 `projects/blog` 下操作。

### 1. 安装依赖

```bash
pnpm install
```

### 2. 启动 PostgreSQL

任选其一：

**A. 本机原生 PostgreSQL 16（当前推荐）**

- 创建用户/库：`blog` / `blog`，数据库名 `blog`，监听 `5432`
- 复制环境变量：根目录 `.env.example` → `api/.env`；`web/.env.local.example` → `web/.env.local`
- 默认 `DATABASE_URL=postgresql://blog:blog@localhost:5432/blog?schema=public`

> 说明：本机曾尝试安装 Docker Desktop，下载长时间卡住后放弃。原生 PG 已验证可用；`docker-compose.yml` 仍保留，待 Docker 可用时用方案 B。

**B. Docker Compose（Docker 可用时）**

```bash
pnpm db:up
```

默认账号 `blog` / `blog`，库名 `blog`，端口 `5432`。停止：`pnpm db:down`。

### 3. 迁移与种子

```bash
pnpm --filter @blog/api prisma:migrate
pnpm --filter @blog/api prisma:seed
```

或已有迁移目录时：

```bash
pnpm --filter @blog/api exec prisma migrate deploy
pnpm --filter @blog/api prisma:seed
```

默认管理员（可用 `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` 覆盖）：

- 邮箱：`admin@example.com`
- 密码：`admin123456`

> **Windows / BOM：** 若 `migrate` 报 SQL 语法错误且文件开头异常，检查 `api/prisma/migrations/**/migration.sql` 是否带 UTF-8 BOM；去掉 BOM 后再跑。

### 4. 启动开发服务

```bash
pnpm dev
```

或分别启动：

```bash
pnpm dev:api   # Nest → http://localhost:3001
pnpm dev:web   # Next → http://localhost:3000
```

浏览器请求走同源 `/api/*`，由 Next rewrite 到 API（`API_INTERNAL_URL`，默认 `http://localhost:3001`）。鉴权 Cookie 名默认 `blog_token`（httpOnly）。

### 5. 打开站点

- 前台：http://localhost:3000
- 管理端：http://localhost:3000/admin （登录页 `/admin/login`）

## 端口一览

| 服务 | 端口 |
|------|------|
| Next（web） | 3000 |
| Nest（api） | 3001 |
| PostgreSQL | 5432 |
