"use client";

import { Alert, Spin, Typography } from "antd";
import { useEffect, useState } from "react";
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
    <div>
      <Typography.Title level={3}>新建文章</Typography.Title>
      {error ? <Alert type="error" showIcon message={error} /> : null}
      {!ready ? (
        <div style={{ textAlign: "center", padding: 48 }}>
          <Spin size="large" />
        </div>
      ) : null}
      {ready && !error ? (
        <PostForm mode="create" categories={categories} tags={tags} />
      ) : null}
    </div>
  );
}
