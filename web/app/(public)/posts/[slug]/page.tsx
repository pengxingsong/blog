import Link from "next/link";
import { StateMessage } from "@/components/public/post-list";
import { ApiError, apiGet, type PostDetail } from "@/lib/api";

type Params = Promise<{ slug: string }>;

function formatDate(value: string | null) {
  if (!value) return null;
  try {
    return new Intl.DateTimeFormat("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(value));
  } catch {
    return null;
  }
}

export default async function PostDetailPage({
  params,
}: {
  params: Params;
}) {
  const { slug } = await params;

  let post: PostDetail | null = null;
  let error: string | null = null;
  let notFound = false;

  try {
    post = await apiGet<PostDetail>(`/api/posts/${encodeURIComponent(slug)}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) {
      notFound = true;
    } else {
      error = e instanceof Error ? e.message : "无法加载文章";
    }
  }

  if (notFound) {
    return (
      <div style={{ maxWidth: "48rem", margin: "0 auto", display: "grid", gap: "1rem" }}>
        <StateMessage title="文章不存在" detail="这篇内容未发布或不存在。" />
        <Link href="/posts" style={{ color: "var(--accent)" }}>
          返回文章库
        </Link>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div style={{ maxWidth: "48rem", margin: "0 auto", display: "grid", gap: "1rem" }}>
        <StateMessage
          title="加载失败"
          detail={`${error ?? "未知错误"}。请确认 API 与数据库可用后再试。`}
        />
        <Link href="/posts" style={{ color: "var(--accent)" }}>
          返回文章库
        </Link>
      </div>
    );
  }

  const date = formatDate(post.publishedAt ?? post.createdAt);

  return (
    <article
      style={{
        maxWidth: "48rem",
        margin: "0 auto",
        display: "grid",
        gap: "1.25rem",
      }}
    >
      <div>
        <Link
          href="/posts"
          style={{
            color: "var(--muted)",
            textDecoration: "none",
            fontSize: "0.875rem",
          }}
        >
          ← 文章库
        </Link>
      </div>

      <header style={{ display: "grid", gap: "0.65rem" }}>
        <h1 style={{ margin: 0, fontSize: "2rem", lineHeight: 1.25 }}>
          {post.title}
        </h1>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.65rem",
            fontSize: "0.875rem",
            color: "var(--muted)",
          }}
        >
          {date ? <time dateTime={post.publishedAt ?? post.createdAt}>{date}</time> : null}
          {post.category ? (
            <span style={{ color: "var(--accent)" }}>{post.category.name}</span>
          ) : null}
          {post.tags.map((tag) => (
            <span key={tag.id}>#{tag.name}</span>
          ))}
        </div>
        {post.summary ? (
          <p style={{ margin: 0, color: "var(--muted)", lineHeight: 1.6 }}>
            {post.summary}
          </p>
        ) : null}
      </header>

      <div
        style={{
          padding: "1.25rem 1.35rem",
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius)",
          whiteSpace: "pre-wrap",
          lineHeight: 1.7,
          color: "var(--text)",
        }}
      >
        {post.content}
      </div>
    </article>
  );
}
