"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { adminFormStyles as s } from "@/components/admin/admin-form-styles";
import {
  ApiError,
  apiPatch,
  apiPost,
  type PostDetail,
} from "@/lib/api";

export type CategoryOption = { id: string; name: string; slug: string };
export type TagOption = { id: string; name: string; slug: string };

type Props = {
  mode: "create" | "edit";
  postId?: string;
  initial?: Partial<PostDetail>;
  categories: CategoryOption[];
  tags: TagOption[];
};

function slugify(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\u4e00-\u9fff-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function PostForm({
  mode,
  postId,
  initial,
  categories,
  tags,
}: Props) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [status, setStatus] = useState<"draft" | "published">(
    initial?.status === "published" ? "published" : "draft",
  );
  const [categoryId, setCategoryId] = useState(initial?.category?.id ?? "");
  const [tagIds, setTagIds] = useState<string[]>(
    initial?.tags?.map((t) => t.id) ?? [],
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const selectedTags = useMemo(
    () => new Set(tagIds),
    [tagIds],
  );

  function toggleTag(id: string) {
    setTagIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);

    const body = {
      title: title.trim(),
      slug: slug.trim(),
      summary: summary.trim() || undefined,
      content: content.trim(),
      status,
      categoryId: categoryId || undefined,
      tagIds,
    };

    try {
      if (mode === "create") {
        const created = await apiPost<PostDetail>("/api/admin/posts", body);
        router.replace(`/admin/posts/${created.id}`);
        return;
      }
      if (!postId) throw new Error("缺少文章 id");
      await apiPatch<PostDetail>(`/api/admin/posts/${postId}`, {
        ...body,
        categoryId: categoryId || null,
      });
      router.refresh();
      setError(null);
      alert("已保存");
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

  return (
    <form onSubmit={onSubmit} style={s.form}>
      <label style={s.label}>
        标题
        <input
          style={s.input}
          value={title}
          onChange={(e) => {
            const next = e.target.value;
            setTitle(next);
            if (!slugTouched) setSlug(slugify(next));
          }}
          required
        />
      </label>
      <label style={s.label}>
        Slug
        <input
          style={s.input}
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value);
          }}
          required
        />
      </label>
      <label style={s.label}>
        摘要
        <textarea
          style={{ ...s.textarea, minHeight: "4.5rem" }}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
        />
      </label>
      <label style={s.label}>
        正文
        <textarea
          style={s.textarea}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />
      </label>
      <div style={s.row}>
        <label style={{ ...s.label, flex: "1 1 10rem" }}>
          状态
          <select
            style={s.input}
            value={status}
            onChange={(e) =>
              setStatus(e.target.value === "published" ? "published" : "draft")
            }
          >
            <option value="draft">草稿</option>
            <option value="published">已发布</option>
          </select>
        </label>
        <label style={{ ...s.label, flex: "1 1 14rem" }}>
          分类
          <select
            style={s.input}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">无</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <fieldset style={{ border: "none", margin: 0, padding: 0 }}>
        <legend style={{ ...s.muted, marginBottom: "0.5rem" }}>标签</legend>
        <div style={s.chipRow}>
          {tags.length === 0 ? (
            <span style={s.muted}>暂无标签，请先在标签页创建</span>
          ) : (
            tags.map((t) => {
              const on = selectedTags.has(t.id);
              return (
                <label key={t.id} style={s.chip}>
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => toggleTag(t.id)}
                  />
                  {t.name}
                </label>
              );
            })
          )}
        </div>
      </fieldset>
      {error ? <p style={s.error}>{error}</p> : null}
      <div style={s.toolbar}>
        <button type="submit" style={s.button} disabled={pending}>
          {pending ? "保存中…" : mode === "create" ? "创建" : "保存"}
        </button>
        <button
          type="button"
          style={s.buttonGhost}
          onClick={() => router.push("/admin/posts")}
        >
          返回列表
        </button>
      </div>
    </form>
  );
}
