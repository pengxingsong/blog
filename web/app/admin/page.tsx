"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminFormStyles as s } from "@/components/admin/admin-form-styles";
import { apiGet, type PostSummary, type SiteSettings } from "@/lib/api";

export default function AdminDashboardPage() {
  const [posts, setPosts] = useState<PostSummary[] | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [adminPosts, site] = await Promise.all([
          apiGet<PostSummary[]>("/api/admin/posts"),
          apiGet<SiteSettings>("/api/settings"),
        ]);
        if (!cancelled) {
          setPosts(adminPosts);
          setSettings(site);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "加载失败");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const published =
    posts?.filter((p) => p.status === "published").length ?? "—";
  const drafts = posts?.filter((p) => p.status === "draft").length ?? "—";

  return (
    <div style={s.page}>
      <h1 style={s.title}>仪表盘</h1>
      {error ? <p style={s.error}>{error}</p> : null}
      <p style={s.muted}>
        站点：{settings?.siteName ?? "…"} · 文章总数 {posts?.length ?? "…"} ·
        已发布 {published} · 草稿 {drafts}
      </p>
      <div style={s.toolbar}>
        <Link href="/admin/posts/new" style={s.button as React.CSSProperties}>
          新建文章
        </Link>
        <Link href="/admin/posts" style={s.buttonGhost as React.CSSProperties}>
          管理文章
        </Link>
        <Link
          href="/admin/settings"
          style={s.buttonGhost as React.CSSProperties}
        >
          站点设置
        </Link>
      </div>
    </div>
  );
}
