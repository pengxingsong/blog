import { PostList, StateMessage } from "@/components/public/post-list";
import { apiGet, type PostSummary, type SiteSettings } from "@/lib/api";

export default async function HomePage() {
  let settings: SiteSettings | null = null;
  let posts: PostSummary[] = [];
  let error: string | null = null;

  try {
    settings = await apiGet<SiteSettings>("/api/settings");
  } catch {
    settings = null;
  }

  try {
    posts = await apiGet<PostSummary[]>("/api/posts");
  } catch (e) {
    error = e instanceof Error ? e.message : "无法加载文章列表";
  }

  const latest = posts.slice(0, 8);

  return (
    <div style={{ maxWidth: "48rem", margin: "0 auto", display: "grid", gap: "1.25rem" }}>
      <header>
        <h1 style={{ margin: 0, fontSize: "1.75rem" }}>推荐</h1>
        <p style={{ margin: "0.5rem 0 0", color: "var(--muted)" }}>
          {settings?.description?.trim() ||
            "最新已发布内容，按发布时间排序。"}
        </p>
      </header>

      {error ? (
        <StateMessage
          title="加载失败"
          detail={`${error}。请确认 API 与数据库可用后再试。`}
        />
      ) : (
        <section aria-labelledby="latest-heading">
          <h2
            id="latest-heading"
            style={{
              margin: "0 0 0.85rem",
              fontSize: "1rem",
              color: "var(--muted)",
              fontWeight: 600,
            }}
          >
            最新文章
          </h2>
          <PostList posts={latest} />
        </section>
      )}
    </div>
  );
}
