import Link from "next/link";
import { apiGet } from "@/lib/api";
import type { AlbumListResponse, MusicCategory } from "@/lib/music";

type SearchParams = Promise<{ category?: string; page?: string }>;

async function loadCategories(): Promise<MusicCategory[]> {
  try {
    return await apiGet<MusicCategory[]>("/api/music/categories");
  } catch {
    return [];
  }
}

async function loadAlbums(
  category: string | undefined,
  page: number,
): Promise<AlbumListResponse> {
  const qs = new URLSearchParams();
  if (category) qs.set("category", category);
  qs.set("page", String(page));
  qs.set("pageSize", "24");
  try {
    return await apiGet<AlbumListResponse>(`/api/music/albums?${qs}`);
  } catch {
    return { items: [], total: 0, page, pageSize: 24, trackTotal: 0 };
  }
}

export default async function MusicPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const category = sp.category?.trim() || undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  const [categories, data] = await Promise.all([
    loadCategories(),
    loadAlbums(category, page),
  ]);
  const totalPages = Math.max(1, Math.ceil(data.total / data.pageSize));

  function hrefFor(next: { category?: string; page?: number }) {
    const qs = new URLSearchParams();
    const c = next.category === undefined ? category : next.category;
    const p = next.page ?? page;
    if (c) qs.set("category", c);
    if (p > 1) qs.set("page", String(p));
    const s = qs.toString();
    return s ? `/music?${s}` : "/music";
  }

  return (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "72rem" }}>
      <header style={{ display: "grid", gap: "0.35rem" }}>
        <h1 style={{ margin: 0, fontSize: "1.75rem", fontWeight: 700 }}>
          歌曲库
        </h1>
        <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.9375rem" }}>
          当前收录 {data.trackTotal} 首 · {data.total} 张专辑
          {category
            ? ` · ${categories.find((c) => c.slug === category)?.name ?? category}`
            : ""}
        </p>
      </header>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.5rem",
        }}
        role="tablist"
        aria-label="专辑分类"
      >
        <FilterChip href={hrefFor({ category: "", page: 1 })} active={!category}>
          全部
        </FilterChip>
        {categories.map((c) => (
          <FilterChip
            key={c.id}
            href={hrefFor({ category: c.slug, page: 1 })}
            active={category === c.slug}
          >
            {c.name}
          </FilterChip>
        ))}
      </div>

      {data.items.length === 0 ? (
        <p style={{ color: "var(--muted)" }}>暂无专辑</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(10.5rem, 1fr))",
            gap: "1.25rem",
          }}
        >
          {data.items.map((album) => (
            <Link
              key={album.id}
              href={`/album/${album.slug}`}
              style={{
                textDecoration: "none",
                color: "inherit",
                display: "grid",
                gap: "0.55rem",
              }}
            >
              <div
                style={{
                  aspectRatio: "1",
                  borderRadius: "0.75rem",
                  overflow: "hidden",
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                }}
              >
                {album.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={album.coverUrl}
                    alt=""
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "grid",
                      placeItems: "center",
                      color: "var(--muted)",
                      fontSize: "0.875rem",
                    }}
                  >
                    无封面
                  </div>
                )}
              </div>
              <div>
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: "0.9375rem",
                    lineHeight: 1.35,
                  }}
                >
                  {album.title}
                </div>
                <div
                  style={{
                    marginTop: "0.2rem",
                    color: "var(--muted)",
                    fontSize: "0.8125rem",
                  }}
                >
                  {album.artist}
                  {album.category ? ` · ${album.category.name}` : ""}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <nav
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            color: "var(--muted)",
            fontSize: "0.875rem",
          }}
          aria-label="分页"
        >
          {page > 1 ? (
            <Link href={hrefFor({ page: page - 1 })} style={{ color: "var(--accent)" }}>
              上一页
            </Link>
          ) : (
            <span>上一页</span>
          )}
          <span>
            第 {page} / {totalPages} 页 · {data.total} 张专辑
          </span>
          {page < totalPages ? (
            <Link href={hrefFor({ page: page + 1 })} style={{ color: "var(--accent)" }}>
              下一页
            </Link>
          ) : (
            <span>下一页</span>
          )}
        </nav>
      ) : null}
    </div>
  );
}

function FilterChip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href || "/music"}
      style={{
        textDecoration: "none",
        padding: "0.4rem 0.9rem",
        borderRadius: "999px",
        border: `1px solid ${active ? "var(--accent)" : "var(--border)"}`,
        background: active ? "var(--accent)" : "transparent",
        color: active ? "var(--bg)" : "var(--text)",
        fontSize: "0.875rem",
        fontWeight: active ? 600 : 500,
      }}
    >
      {children}
    </Link>
  );
}
