### Task 9: 收尾核对与规范回灌（轻量）

**Files:**
- Modify: `projects/blog/README.md`（补真实命令与默认账号提示）
- Modify（可选）: `projects/aidevelop/wiki/standard/BlogWebProj开发规范.md`、`BlogApiProj开发规范.md`（把实际目录/Cookie/rewrite 约定写进去）
- Modify: `projects/aidevelop/proj/dev01_blog/ai-doc/dev01_blog_设计说明_20261206.md` 状态改为「已落地骨架」或保持并由最终技术文档承接

**Interfaces:**
- Consumes: 已实现代码
- Produces: 文档与实现一致

- [ ] **Step 1: 按设计 §7 跑验收清单并记录结果到 `ai-doc/验收记录_20261206.md`（短表即可）**

- [ ] **Step 2: 回灌规范中与实现不符的条目**

- [ ] **Step 3: 若用户要求，再写 `{任务ID}_最终技术文档_*.md` 并做 CR**

---

## Spec 覆盖自检

| Spec 项 | 任务 |
|---------|------|
| monorepo web+api、pnpm、compose 仅 DB | Task 1–2, 6 |
| 本地 api+web 交互 | Task 1, 6–8 |
| User/Post/Category/Tag/SiteSetting | Task 2, 4–5 |
| JWT httpOnly Cookie + 公开读/管理写 | Task 3–4, 8 |
| 前台壳 + 文章 + 搜索占位播放条 | Task 7 |
| 主题 tinglizhi-dark / light + localStorage | Task 6 |
| 单管理员 + role 预留 | Task 2, 5 |
| 不做媒体闭环/云绑定 | 全任务 YAGNI |

占位符扫描：无 TBD；鉴权与代理方案已写死。

---

## 执行方式

计划已保存到：

`projects/aidevelop/proj/dev01_blog/ai-doc/dev01_blog_实现计划_20261206.md`

**两种执行选项：**

1. **Subagent-Driven（推荐）** — 每任务新开子代理，任务间复查  
2. **Inline Execution** — 本会话按 executing-plans 连续推进并设检查点  

你要哪一种？确认后开始编码。
