### Task 3: Auth 模块（登录 / 当前用户 / Cookie JWT）

**Files:**
- Create: `projects/blog/api/src/modules/auth/auth.module.ts`
- Create: `projects/blog/api/src/modules/auth/auth.service.ts`
- Create: `projects/blog/api/src/modules/auth/auth.controller.ts`
- Create: `projects/blog/api/src/modules/auth/dto/login.dto.ts`
- Create: `projects/blog/api/src/modules/auth/jwt.strategy.ts`
- Create: `projects/blog/api/src/modules/auth/guards/jwt-auth.guard.ts`
- Create: `projects/blog/api/src/modules/auth/decorators/current-user.decorator.ts`
- Test: `projects/blog/api/src/modules/auth/auth.service.spec.ts`

**Interfaces:**
- Consumes: `User` via Prisma；`JWT_SECRET`；`COOKIE_NAME`
- Produces:
  - `POST /api/auth/login` body `{ email, password }` → Set-Cookie + `{ user: { id, email, name, role } }`
  - `POST /api/auth/logout` → 清 Cookie
  - `GET /api/auth/me` → 当前用户或 401
  - `JwtAuthGuard`；`@CurrentUser()` → `{ userId: string; role: Role }`

- [ ] **Step 1: 写失败单测（密码校验）**

```ts
// auth.service.spec.ts
describe('AuthService', () => {
  it('rejects wrong password', async () => {
    // mock prisma.user.findUnique 返回固定 hash
    // expect login to throw UnauthorizedException
  });
});
```

Run: `pnpm --filter @blog/api test -- auth.service.spec`

Expected: FAIL（服务未实现）或按 TDD 先红。

- [ ] **Step 2: 实现 AuthService.login / logoutCookieOptions / me**

- 用 `bcrypt.compare`
- JWT payload：`{ sub: user.id, role: user.role }`
- Cookie：`httpOnly: true`、`sameSite: 'lax'`、`path: '/'`、`secure: false`（本地）

- [ ] **Step 3: Controller 挂路由并接入 AppModule**

- [ ] **Step 4: 再跑测试 Expected: PASS**

- [ ] **Step 5: 建议提交** `feat(dev01_blog): add auth login cookie jwt`

---

