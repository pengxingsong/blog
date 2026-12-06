### Task 5: Seed 管理员与示例内容

**Files:**
- Create: `projects/blog/api/prisma/seed.ts`

**Interfaces:**
- Consumes: `SEED_ADMIN_EMAIL` `SEED_ADMIN_PASSWORD`
- Produces: 1 admin、1 category、2 tags、2 posts（1 published / 1 draft）、SiteSetting 默认行

- [ ] **Step 1: 编写 seed.ts**

用 `bcrypt.hash(password, 10)`；`SiteSetting.id = 'default'`；`defaultTheme = 'tinglizhi-dark'`；`siteName` 可用「内容站」或自定。

- [ ] **Step 2: 执行 seed**

```powershell
cd projects/blog/api
pnpm prisma:seed
```

Expected: 无报错；再 login：

```powershell
curl -c cookies.txt -X POST http://localhost:3001/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin@example.com\",\"password\":\"admin123456\"}"
curl -b cookies.txt http://localhost:3001/api/auth/me
```

Expected: 返回 admin 用户。

---

