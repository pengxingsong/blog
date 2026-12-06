"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeSwitcher } from "@/components/theme-switcher";
import {
  getMe,
  isUnauthorized,
  logout,
  type AuthUser,
} from "@/lib/auth";

const NAV = [
  { href: "/admin", label: "仪表盘", exact: true },
  { href: "/admin/posts", label: "文章" },
  { href: "/admin/categories", label: "分类" },
  { href: "/admin/tags", label: "标签" },
  { href: "/admin/settings", label: "设置" },
] as const;

function navActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === "/admin/login";
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(isLogin);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isLogin) {
      setReady(true);
      return;
    }

    let cancelled = false;
    setReady(false);
    setError(null);

    (async () => {
      try {
        const me = await getMe();
        if (!cancelled) {
          setUser(me);
          setReady(true);
        }
      } catch (err) {
        if (cancelled) return;
        if (isUnauthorized(err)) {
          const next = encodeURIComponent(pathname || "/admin");
          router.replace(`/admin/login?next=${next}`);
          return;
        }
        setError(err instanceof Error ? err.message : "鉴权失败");
        setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLogin, pathname, router]);

  async function handleLogout() {
    try {
      await logout();
    } catch {
      // still leave admin UI
    }
    setUser(null);
    router.replace("/admin/login");
  }

  if (isLogin) {
    return <>{children}</>;
  }

  if (!ready) {
    return (
      <div style={styles.centered}>
        <p style={{ color: "var(--muted)" }}>正在验证登录…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.centered}>
        <p style={{ color: "var(--danger, #c44)" }}>{error}</p>
        <Link href="/admin/login" style={{ marginTop: "1rem" }}>
          去登录
        </Link>
      </div>
    );
  }

  return (
    <div style={styles.shell}>
      <aside style={styles.aside}>
        <div style={styles.brand}>管理后台</div>
        <nav style={styles.nav} aria-label="管理导航">
          {NAV.map((item) => {
            const active = navActive(pathname, item.href, "exact" in item);
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  ...styles.navLink,
                  background: active ? "var(--accent)" : "transparent",
                  color: active ? "var(--bg)" : "var(--text)",
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div style={styles.asideFooter}>
          <ThemeSwitcher />
          <div style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
            {user?.email}
          </div>
          <button type="button" onClick={handleLogout} style={styles.button}>
            退出登录
          </button>
          <Link href="/" style={{ fontSize: "0.85rem" }}>
            回公开站
          </Link>
        </div>
      </aside>
      <main style={styles.main}>{children}</main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  centered: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    background: "var(--bg)",
    color: "var(--text)",
    gap: "0.5rem",
  },
  shell: {
    display: "flex",
    minHeight: "100vh",
    background: "var(--bg)",
    color: "var(--text)",
  },
  aside: {
    width: "14rem",
    flexShrink: 0,
    borderRight: "1px solid var(--border)",
    background: "var(--surface)",
    display: "flex",
    flexDirection: "column",
    padding: "1.25rem 1rem",
    gap: "1rem",
  },
  brand: {
    fontWeight: 700,
    fontSize: "1.1rem",
  },
  nav: {
    display: "flex",
    flexDirection: "column",
    gap: "0.35rem",
    flex: 1,
  },
  navLink: {
    textDecoration: "none",
    padding: "0.55rem 0.75rem",
    borderRadius: "var(--radius)",
    fontSize: "0.95rem",
  },
  asideFooter: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },
  main: {
    flex: 1,
    minWidth: 0,
    padding: "1.5rem 1.5rem 2rem",
    overflow: "auto",
  },
  button: {
    cursor: "pointer",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    background: "transparent",
    color: "var(--text)",
    padding: "0.45rem 0.75rem",
    fontSize: "0.875rem",
  },
};
