"use client";

import {
  DashboardOutlined,
  FileTextOutlined,
  LogoutOutlined,
  SettingOutlined,
  TagsOutlined,
  AppstoreOutlined,
  HomeOutlined,
  MenuOutlined,
  CustomerServiceOutlined,
} from "@ant-design/icons";
import { Avatar, Button, Layout, Menu, Spin, Typography, theme } from "antd";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { apiGet } from "@/lib/api";
import {
  getMe,
  isUnauthorized,
  logout,
  type AuthUser,
} from "@/lib/auth";

const { Header, Sider, Content } = Layout;

type NavItem = { key: string; icon?: React.ReactNode; label: string };

type MenuNode = {
  id: string;
  title: string;
  href: string | null;
  enabled: boolean;
  children: MenuNode[];
};

const FALLBACK_NAV: NavItem[] = [
  { key: "/admin", icon: <DashboardOutlined />, label: "仪表盘" },
  { key: "/admin/posts", icon: <FileTextOutlined />, label: "文章" },
  { key: "/admin/categories", icon: <AppstoreOutlined />, label: "分类" },
  { key: "/admin/tags", icon: <TagsOutlined />, label: "标签" },
  { key: "/admin/menus", icon: <MenuOutlined />, label: "菜单管理" },
  {
    key: "/admin/music/albums",
    icon: <CustomerServiceOutlined />,
    label: "歌曲库",
  },
  {
    key: "/admin/music/categories",
    icon: <AppstoreOutlined />,
    label: "音乐分类",
  },
  {
    key: "/admin/music/tracks",
    icon: <CustomerServiceOutlined />,
    label: "曲目",
  },
  { key: "/admin/settings", icon: <SettingOutlined />, label: "设置" },
];

function iconFor(href: string | null, title: string) {
  const key = href || title;
  if (key.includes("/posts")) return <FileTextOutlined />;
  if (key.includes("/categories") && !key.includes("music"))
    return <AppstoreOutlined />;
  if (key.includes("/tags")) return <TagsOutlined />;
  if (key.includes("/menus")) return <MenuOutlined />;
  if (key.includes("/music")) return <CustomerServiceOutlined />;
  if (key.includes("/settings")) return <SettingOutlined />;
  if (key === "/admin" || title.includes("仪表")) return <DashboardOutlined />;
  return <AppstoreOutlined />;
}

function flattenEnabled(nodes: MenuNode[]): NavItem[] {
  const out: NavItem[] = [];
  for (const n of nodes) {
    if (!n.enabled) continue;
    if (n.href) {
      out.push({
        key: n.href,
        label: n.title,
        icon: iconFor(n.href, n.title),
      });
    }
    if (n.children?.length) out.push(...flattenEnabled(n.children));
  }
  return out;
}

function selectedKey(pathname: string, nav: NavItem[]): string {
  const hit = [...nav]
    .sort((a, b) => b.key.length - a.key.length)
    .find((item) =>
      item.key === "/admin"
        ? pathname === "/admin"
        : pathname === item.key || pathname.startsWith(`${item.key}/`),
    );
  return hit?.key ?? "/admin";
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { token } = theme.useToken();
  const isLogin = pathname === "/admin/login";
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(isLogin);
  const [error, setError] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [nav, setNav] = useState<NavItem[]>(FALLBACK_NAV);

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
        if (cancelled) return;
        setUser(me);
        try {
          const tree = await apiGet<MenuNode[]>("/api/admin/menus?scope=admin");
          const items = flattenEnabled(tree).filter((i) =>
            i.key.startsWith("/admin"),
          );
          if (items.length) setNav(items);
          else setNav(FALLBACK_NAV);
        } catch {
          setNav(FALLBACK_NAV);
        }
        setReady(true);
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

  const menuItems = useMemo(
    () =>
      nav.map((item) => ({
        key: item.key,
        icon: item.icon,
        label: item.label,
      })),
    [nav],
  );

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
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: token.colorBgLayout,
        }}
      >
        <Spin size="large" />
        <Typography.Text type="secondary" style={{ marginTop: 16 }}>
          正在验证登录…
        </Typography.Text>
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          background: token.colorBgLayout,
        }}
      >
        <Typography.Text type="danger">{error}</Typography.Text>
        <Link href="/admin/login">
          <Button type="primary">去登录</Button>
        </Link>
      </div>
    );
  }

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="dark"
      >
        <div
          style={{
            height: 48,
            margin: 16,
            color: "#fff",
            fontWeight: 600,
            fontSize: collapsed ? 14 : 16,
            display: "flex",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "flex-start",
          }}
        >
          {collapsed ? "管" : "管理后台"}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey(pathname, nav)]}
          items={menuItems}
          onClick={({ key }) => router.push(key)}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            background: token.colorBgContainer,
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 16,
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: token.colorTextSecondary }}
          >
            <HomeOutlined /> 公开站
          </Link>
          <Avatar style={{ backgroundColor: token.colorPrimary }}>
            {(user?.name || user?.email || "A").slice(0, 1).toUpperCase()}
          </Avatar>
          <Typography.Text type="secondary">{user?.email}</Typography.Text>
          <Button
            type="text"
            icon={<LogoutOutlined />}
            onClick={() => void handleLogout()}
          >
            退出
          </Button>
        </Header>
        <Content style={{ margin: 24 }}>
          <div
            style={{
              background: token.colorBgContainer,
              padding: 24,
              borderRadius: token.borderRadiusLG,
              minHeight: 360,
            }}
          >
            {children}
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}
