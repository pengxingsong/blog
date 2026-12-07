"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type PublicMenuNode = {
  id: string;
  title: string;
  href: string | null;
  children: PublicMenuNode[];
};

function isActive(pathname: string, href: string | null): boolean {
  if (!href) return false;
  const pathOnly = href.split("?")[0] || href;
  if (pathOnly === "/") return pathname === "/";
  return pathname === pathOnly || pathname.startsWith(`${pathOnly}/`);
}

function NavItem({
  node,
  depth,
  pathname,
}: {
  node: PublicMenuNode;
  depth: number;
  pathname: string;
}) {
  const hasChildren = node.children.length > 0;
  const href = node.href?.trim() || null;
  const active = isActive(pathname, href);
  const paddingLeft = `${0.75 + depth * 0.75}rem`;

  if (href) {
    return (
      <div>
        <Link
          href={href}
          aria-current={active ? "page" : undefined}
          style={{
            textDecoration: "none",
            display: "block",
            padding: `0.55rem ${paddingLeft}`,
            borderRadius: "calc(var(--radius) - 6px)",
            background: active ? "var(--accent)" : "transparent",
            color: active ? "var(--bg)" : "var(--text)",
            fontSize: "0.9375rem",
            fontWeight: active ? 600 : 500,
          }}
        >
          {node.title}
        </Link>
        {hasChildren
          ? node.children.map((child) => (
              <NavItem
                key={child.id}
                node={child}
                depth={depth + 1}
                pathname={pathname}
              />
            ))
          : null}
      </div>
    );
  }

  return (
    <div>
      <span
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.5rem",
          padding: `0.55rem ${paddingLeft}`,
          borderRadius: "calc(var(--radius) - 6px)",
          color: hasChildren ? "var(--text)" : "var(--muted)",
          fontSize: "0.9375rem",
          fontWeight: hasChildren ? 600 : 500,
          cursor: hasChildren ? "default" : "not-allowed",
        }}
        title={hasChildren ? undefined : "即将推出"}
      >
        {node.title}
        {!hasChildren ? (
          <span
            style={{
              fontSize: "0.6875rem",
              padding: "0.15rem 0.4rem",
              border: "1px solid var(--border)",
              borderRadius: "999px",
              color: "var(--muted)",
              flexShrink: 0,
            }}
          >
            即将推出
          </span>
        ) : null}
      </span>
      {hasChildren
        ? node.children.map((child) => (
            <NavItem
              key={child.id}
              node={child}
              depth={depth + 1}
              pathname={pathname}
            />
          ))
        : null}
    </div>
  );
}

export function Sidebar({
  siteName,
  menus,
}: {
  siteName: string;
  menus: PublicMenuNode[];
}) {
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
        overflowY: "auto",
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

      <nav aria-label="主导航" style={{ display: "grid", gap: "0.15rem" }}>
        {menus.length === 0 ? (
          <span
            style={{
              padding: "0.55rem 0.75rem",
              color: "var(--muted)",
              fontSize: "0.875rem",
            }}
          >
            暂无导航，请在后台配置菜单
          </span>
        ) : (
          menus.map((node) => (
            <NavItem
              key={node.id}
              node={node}
              depth={0}
              pathname={pathname}
            />
          ))
        )}
      </nav>
    </aside>
  );
}
