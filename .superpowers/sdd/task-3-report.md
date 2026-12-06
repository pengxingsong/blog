# Task 3 Report: Auth 模块（登录 / 当前用户 / Cookie JWT）

## Status

**DONE**

## Summary

在 `@blog/api` 按 TDD 落地 Auth 模块：Cookie JWT 登录 / 登出 / 当前用户、`JwtAuthGuard`、`@CurrentUser()`，并接入 `AppModule`。单测用 mock Prisma，不依赖本机 Postgres。

## Commits

None（按要求未 git commit）。建议提交信息：`feat(dev01_blog): add auth login cookie jwt`

## What was created

| Path | Notes |
|------|--------|
| `api/src/modules/auth/auth.module.ts` | JwtModule + PassportModule + AuthController/Service/JwtStrategy |
| `api/src/modules/auth/auth.service.ts` | `login`（bcrypt.compare）、`cookieOptions` / `logoutCookieOptions`、`me` |
| `api/src/modules/auth/auth.controller.ts` | `POST login` / `POST logout` / `GET me` |
| `api/src/modules/auth/dto/login.dto.ts` | email + password validation |
| `api/src/modules/auth/jwt.strategy.ts` | Cookie extractor → `{ userId, role }` |
| `api/src/modules/auth/guards/jwt-auth.guard.ts` | `AuthGuard('jwt')` |
| `api/src/modules/auth/decorators/current-user.decorator.ts` | `@CurrentUser()` |
| `api/src/modules/auth/auth.service.spec.ts` | 错误密码 → `UnauthorizedException` |
| `api/src/app.module.ts` | `imports: [PrismaModule, AuthModule]` |

## Interfaces

- `POST /api/auth/login` `{ email, password }` → Set-Cookie（`COOKIE_NAME`，httpOnly / sameSite lax / path `/` / secure false）+ `{ user: { id, email, name, role } }`
- `POST /api/auth/logout` → `clearCookie`（同 options）
- `GET /api/auth/me` → 当前用户或 401（`JwtAuthGuard`）
- JWT payload：`{ sub, role }`；`@CurrentUser()` → `{ userId, role }`

## Tests / verification (TDD)

| Step | Command | Result |
|------|---------|--------|
| RED | `pnpm --filter @blog/api test -- auth.service.spec`（仅有 spec、无 `auth.service`） | FAIL — `Cannot find module './auth.service'` |
| GREEN | 实现后同命令 | PASS — `1 passed` |
| Build | `pnpm --filter @blog/api run build` | PASS |
| All unit | `pnpm --filter @blog/api test` | PASS — 2 suites / 2 tests |

> 说明：`@nestjs/jwt@12` 为 ESM（`"type":"module"`），spec 内对 `@nestjs/jwt` 使用 `jest.mock`，避免 Jest 无法 require ESM 导致套件无法启动。

## Concerns / deferred

1. **无 live DB / e2e**：未对真实 Postgres 做登录冒烟；DONE 以 mock Prisma 单测 + build 为准。
2. **环境变量**：`JWT_SECRET` / `COOKIE_NAME` / `JWT_EXPIRES_IN` 读 `process.env`，缺省回退 `change-me-in-local-dev` / `blog_token` / `7d`。项目尚未接入 `@nestjs/config` / dotenv；若进程未注入 `api/.env`，会用回退值（与 Task 2 未加载 dotenv 的现状一致）。
3. **Cookie `maxAge` / `expires`**：未设置；依赖 JWT 自身过期，浏览器会话期 Cookie 行为取决于浏览器关闭策略。

## Follow-up

1. DB 就绪后 seed admin，再手工或 e2e 验证 login → cookie → `/api/auth/me`。
2. 后续可加 `@nestjs/config` 统一加载 env。
3. 可选：为人机提交 `feat(dev01_blog): add auth login cookie jwt`。
