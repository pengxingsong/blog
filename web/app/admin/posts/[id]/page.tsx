"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { adminFormStyles as s } from "@/components/admin/admin-form-styles";
import {
  PostForm,
  type CategoryOption,
  type TagOption,
} from "@/components/admin/post-form";
import { apiGet, type PostDetail } from "@/lib/api";

export default function AdminEditPostPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [post, setPost] = useState<PostDetail | null>(null);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [tags, setTags] = useState<TagOption[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    (async () => {
      try {
        const [detail, cats, tagList] = await Promise.all([
          apiGet<PostDetail>(`/api/admin/posts/${id}`),
          apiGet<CategoryOption[]>("/api/categories"),
          apiGet<TagOption[]>("/api/tags"),
        ]);
        if (!cancelled) {
          setPost(detail);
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
  }, [id]);

  return (
    <div style={s.page}>
      <h1 style={s.title}>编辑文章</h1>
      {error ? <p style={s.error}>{error}</p> : null}
      {!ready ? <p style={s.muted}>加载中…</p> : null}
      {ready && post ? (
        <PostForm
          mode="edit"
          postId={post.id}
          initial={post}
          categories={categories}
          tags={tags}
        />
      ) : null}
    </div>
  );
}
