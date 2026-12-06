"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "推荐", match: (path: string) => path === "/" },
  {
    href: "/posts",
    label: "文章库",
    match: (path: string) => path === "/posts" || path.startsWith("/posts/"),
  },
] as const;

export function Sidebar({ siteName }: { siteName: string }) {
  const pathname = usePathname();

  return (
    <aside
      style={{
        width: "14rem",
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        gap: "1.5rem",
        padding: "1.25rem 1rem",
        background: "var(--surface)",
        borderRight: "1px solid var(--border)",
        minHeight: 0,
      }}
    >
      <div>
        <Link
          href="/"
          style={{
            textDecoration: "none",
            color: "var(--text)",
            fontWeight: 700,
            fontSize: "1.125rem",
            letterSpacing: "0.02em",
          }}
        >
          {siteName}
        </Link>
        <p
          style={{
            margin: "0.35rem 0 0",
            fontSize: "0.75rem",
            color: "var(--muted)",
          }}
        >
          公开内容站
        </p>
      </div>

      <nav aria-label="主导航" style={{ display: "grid", gap: "0.35rem" }}>
        {NAV.map((item) => {
          const active = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              style={{
                textDecoration: "none",
                padding: "0.55rem 0.75rem",
                borderRadius: "calc(var(--radius) - 6px)",
                background: active ? "var(--accent)" : "transparent",
                color: active ? "var(--bg)" : "var(--text)",
                fontSize: "0.9375rem",
                fontWeight: active ? 600 : 500,
              }}
            >
              {item.label}
            </Link>
          );
        })}

        <span
          style={{
            padding: "0.55rem 0.75rem",
            borderRadius: "calc(var(--radius) - 6px)",
            color: "var(--muted)",
            fontSize: "0.9375rem",
            cursor: "not-allowed",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem",
          }}
          title="即将推出"
        >
          视频库
          <span
            style={{
              fontSize: "0.6875rem",
              padding: "0.15rem 0.4rem",
              border: "1px solid var(--border)",
              borderRadius: "999px",
              color: "var(--muted)",
            }}
          >
            即将推出
          </span>
        </span>
      </nav>
    </aside>
  );
}
