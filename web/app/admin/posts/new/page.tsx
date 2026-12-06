"use client";

import { useEffect, useState } from "react";
import { adminFormStyles as s } from "@/components/admin/admin-form-styles";
import {
  PostForm,
  type CategoryOption,
  type TagOption,
} from "@/components/admin/post-form";
import { apiGet } from "@/lib/api";

export default function AdminNewPostPage() {
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [tags, setTags] = useState<TagOption[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [cats, tagList] = await Promise.all([
          apiGet<CategoryOption[]>("/api/categories"),
          apiGet<TagOption[]>("/api/tags"),
        ]);
        if (!cancelled) {
          setCategories(cats);
          setTags(tagList);
          setReady(true);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "加载失败");
          setReady(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div style={s.page}>
      <h1 style={s.title}>新建文章</h1>
      {error ? <p style={s.error}>{error}</p> : null}
      {!ready ? <p style={s.muted}>加载选项…</p> : null}
      {ready && !error ? (
        <PostForm mode="create" categories={categories} tags={tags} />
      ) : null}
    </div>
  );
}
