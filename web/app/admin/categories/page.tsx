"use client";

import { FormEvent, useEffect, useState } from "react";
import { adminFormStyles as s } from "@/components/admin/admin-form-styles";
import {
  ApiError,
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
} from "@/lib/api";

type Category = { id: string; name: string; slug: string };

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [editing, setEditing] = useState<Category | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function load() {
    setError(null);
    try {
      setItems(await apiGet<Category[]>("/api/categories"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "加载失败");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  function startEdit(item: Category) {
    setEditing(item);
    setName(item.name);
    setSlug(item.slug);
  }

  function resetForm() {
    setEditing(null);
    setName("");
    setSlug("");
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      if (editing) {
        await apiPatch(`/api/admin/categories/${editing.id}`, {
          name: name.trim(),
          slug: slug.trim(),
        });
      } else {
        await apiPost("/api/admin/categories", {
          name: name.trim(),
          slug: slug.trim(),
        });
      }
      resetForm();
      await load();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "保存失败",
      );
    } finally {
      setPending(false);
    }
  }

  async function handleDelete(item: Category) {
    if (!confirm(`确定删除分类「${item.name}」？`)) return;
    try {
      await apiDelete(`/api/admin/categories/${item.id}`);
      if (editing?.id === item.id) resetForm();
      await load();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "删除失败");
    }
  }

  return (
    <div style={s.page}>
      <h1 style={s.title}>分类</h1>
      <form onSubmit={onSubmit} style={{ ...s.form, marginBottom: "1.5rem" }}>
        <div style={s.row}>
          <label style={{ ...s.label, flex: "1 1 10rem" }}>
            名称
            <input
              style={s.input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
          <label style={{ ...s.label, flex: "1 1 10rem" }}>
            Slug
            <input
              style={s.input}
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              required
            />
          </label>
        </div>
        {error ? <p style={s.error}>{error}</p> : null}
        <div style={s.toolbar}>
          <button type="submit" style={s.button} disabled={pending}>
            {pending ? "保存中…" : editing ? "更新" : "新增"}
          </button>
          {editing ? (
            <button type="button" style={s.buttonGhost} onClick={resetForm}>
              取消编辑
            </button>
          ) : null}
        </div>
      </form>
      <table style={s.table}>
        <thead>
          <tr>
            <th style={s.th}>名称</th>
            <th style={s.th}>Slug</th>
            <th style={s.th}>操作</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td style={s.td}>{item.name}</td>
              <td style={s.td}>{item.slug}</td>
              <td style={s.td}>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    style={{
                      ...s.buttonGhost,
                      padding: "0.2rem 0.5rem",
                      fontSize: "0.85rem",
                    }}
                    onClick={() => startEdit(item)}
                  >
                    编辑
                  </button>
                  <button
                    type="button"
                    style={{
                      ...s.buttonGhost,
                      padding: "0.2rem 0.5rem",
                      fontSize: "0.85rem",
                    }}
                    onClick={() => void handleDelete(item)}
                  >
                    删除
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {items.length === 0 ? <p style={s.muted}>暂无分类</p> : null}
    </div>
  );
}
