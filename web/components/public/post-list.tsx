import Link from "next/link";
import type { PostSummary } from "@/lib/api";

function formatDate(value: string | null) {
  if (!value) return null;
  try {
    return new Intl.DateTimeFormat("zh-CN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(value));
  } catch {
    return null;
  }
}

export function PostList({
  posts,
  emptyMessage = "暂时还没有已发布的文章。",
}: {
  posts: PostSummary[];
  emptyMessage?: string;
}) {
  if (posts.length === 0) {
    return (
      <p
        style={{
          margin: 0,
          padding: "1.5rem",
          color: "var(--muted)",
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius)",
        }}
      >
        {emptyMessage}
      </p>
    );
  }

  return (
    <ul
      style={{
        listStyle: "none",
        margin: 0,
        padding: 0,
        display: "grid",
        gap: "0.85rem",
      }}
    >
      {posts.map((post) => {
        const date = formatDate(post.publishedAt ?? post.createdAt);
        return (
          <li key={post.id}>
            <Link
              href={`/posts/${post.slug}`}
              style={{
                display: "block",
                textDecoration: "none",
                color: "inherit",
                padding: "1rem 1.15rem",
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius)",
              }}
            >
              <h2
                style={{
                  margin: 0,
                  fontSize: "1.05rem",
                  color: "var(--text)",
                }}
              >
                {post.title}
              </h2>
              {post.summary ? (
                <p
                  style={{
                    margin: "0.45rem 0 0",
                    color: "var(--muted)",
                    fontSize: "0.9rem",
                    lineHeight: 1.5,
                  }}
                >
                  {post.summary}
                </p>
              ) : null}
              <div
                style={{
                  marginTop: "0.65rem",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "0.5rem",
                  fontSize: "0.75rem",
                  color: "var(--muted)",
                }}
              >
                {date ? <span>{date}</span> : null}
                {post.category ? (
                  <span style={{ color: "var(--accent)" }}>
                    {post.category.name}
                  </span>
                ) : null}
                {post.tags.map((tag) => (
                  <span key={tag.id}>#{tag.name}</span>
                ))}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function StateMessage({
  title,
  detail,
}: {
  title: string;
  detail?: string;
}) {
  return (
    <div
      role="alert"
      style={{
        padding: "1.5rem",
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",
      }}
    >
      <p style={{ margin: 0, fontWeight: 600, color: "var(--text)" }}>
        {title}
      </p>
      {detail ? (
        <p
          style={{
            margin: "0.5rem 0 0",
            color: "var(--muted)",
            fontSize: "0.9rem",
          }}
        >
          {detail}
        </p>
      ) : null}
    </div>
  );
}
