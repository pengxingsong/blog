"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminFormStyles as s } from "@/components/admin/admin-form-styles";
import {
  ApiError,
  apiDelete,
  apiGet,
  type PostSummary,
} from "@/lib/api";

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setPosts(await apiGet<PostSummary[]>("/api/admin/posts"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleDelete(id: string, title: string) {
    if (!confirm(`确定删除「${title}」？`)) return;
    try {
      await apiDelete(`/api/admin/posts/${id}`);
      await load();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "删除失败");
    }
  }

  return (
    <div style={{ ...s.page, maxWidth: "64rem" }}>
      <div style={s.toolbar}>
        <h1 style={{ ...s.title, margin: 0, flex: 1 }}>文章</h1>
        <Link href="/admin/posts/new" style={s.button as React.CSSProperties}>
          新建
        </Link>
      </div>
      {loading ? <p style={s.muted}>加载中…</p> : null}
      {error ? <p style={s.error}>{error}</p> : null}
      {!loading && !error && posts.length === 0 ? (
        <p style={s.muted}>暂无文章</p>
      ) : null}
      {posts.length > 0 ? (
        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th}>标题</th>
              <th style={s.th}>状态</th>
              <th style={s.th}>分类</th>
              <th style={s.th}>更新</th>
              <th style={s.th}>操作</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((p) => (
              <tr key={p.id}>
                <td style={s.td}>
                  <div>{p.title}</div>
                  <div style={s.muted}>{p.slug}</div>
                </td>
                <td style={s.td}>{p.status}</td>
                <td style={s.td}>{p.category?.name ?? "—"}</td>
                <td style={s.td}>
                  {new Date(p.updatedAt).toLocaleString("zh-CN")}
                </td>
                <td style={s.td}>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <Link href={`/admin/posts/${p.id}`}>编辑</Link>
                    {p.status === "published" ? (
                      <Link href={`/posts/${p.slug}`} target="_blank">
                        公开页
                      </Link>
                    ) : null}
                    <button
                      type="button"
                      style={{
                        ...s.buttonGhost,
                        padding: "0.2rem 0.5rem",
                        fontSize: "0.85rem",
                      }}
                      onClick={() => void handleDelete(p.id, p.title)}
                    >
                      删除
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </div>
  );
}
