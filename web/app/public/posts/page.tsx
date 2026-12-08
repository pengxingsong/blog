import { PostList, StateMessage } from "@/components/public/post-list";
import { apiGet, buildPostsQuery, type PostSummary } from "@/lib/api";

type SearchParams = Promise<{ q?: string }>;

export default async function PostsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";

  let posts: PostSummary[] = [];
  let error: string | null = null;

  try {
    posts = await apiGet<PostSummary[]>(buildPostsQuery({ q: query }));
  } catch (e) {
    error = e instanceof Error ? e.message : "无法加载文章库";
  }

  return (
    <div style={{ maxWidth: "48rem", margin: "0 auto", display: "grid", gap: "1.25rem" }}>
      <header>
        <h1 style={{ margin: 0, fontSize: "1.75rem" }}>文章库</h1>
        <p style={{ margin: "0.5rem 0 0", color: "var(--muted)" }}>
          {query
            ? `搜索「${query}」的结果`
            : "浏览全部已发布文章，可用顶栏按标题搜索。"}
        </p>
      </header>

      {error ? (
        <StateMessage
          title="加载失败"
          detail={`${error}。请确认 API 与数据库可用后再试。`}
        />
      ) : (
        <PostList
          posts={posts}
          emptyMessage={
            query
              ? `没有找到标题或内容匹配「${query}」的文章。`
              : "暂时还没有已发布的文章。"
          }
        />
      )}
    </div>
  );
}
