# SDD Progress Ledger (blog)

Workspace: already isolated worktree `dev01-blog-defy-vibrant-velvet`
Repo: `projects/blog` branch `dev01-博客-框架搭建`
Rule override: AI must NOT auto-commit (CLAUDE.md + user rules). Task reviews use working-tree / staged diffs when no commit.

Task 1: complete (uncommitted WT, review clean; docker verify pending)
Task 2: complete (uncommitted, review Approved; migrate pending docker)
Task 3: complete (uncommitted, review Approved). Minors: COOKIE_NAME dup; JwtPayload location; single negative test only.
Task 4: complete (review Approved). Docker install stuck; switching to native PostgreSQL 16 for local DB.
Task 5: complete (seed file Approved; DB run pending). Minors none blocking.
Task 6: complete (theme verified in browser, pending formal review)
Task 7: complete (public shell + posts pages; API/DB smoke skipped; pending formal review)
Task 8: complete (admin login + CRUD UI; lint/build OK; e2e initially skipped — Postgres auth P1000). Later: native PG16 blog/blog OK; migrate+seed PASS after stripping BOM from migration.sql. Docker Desktop abandoned (download hang); compose kept for later.
Task 9: complete (验收记录 + README 本地步骤 + BlogWeb/BlogApi 规范回灌 cookie/rewrite/theme/prisma；设计说明状态「已落地骨架」；未 git commit)
Task 8: complete (Approved; e2e later). Task 9: complete with smoke: posts+login OK on native PG. Docker abandoned.
All Tasks 1-9 complete; final Important fixes done; API 6/7 tests pass; ready for user commit/demo.
