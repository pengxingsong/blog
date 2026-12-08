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
import type { ItemType } from "antd/es/menu/interface";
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

type MenuNode = {
  id: string;
  title: string;
  href: string | null;
  enabled: boolean;
  children: MenuNode[];
};

const FALLBACK_ITEMS: ItemType[] = [
  {
    key: "/admin",
    icon: <DashboardOutlined />,
    label: "仪表盘",
  },
  {
    key: "group:music",
    icon: <CustomerServiceOutlined />,
    label: "音乐站",
    children: [
      {
        key: "/admin/music/categories",
        icon: <AppstoreOutlined />,
        label: "音乐分类",
      },
      {
        key: "/admin/music/albums",
        icon: <CustomerServiceOutlined />,
        label: "歌曲库",
      },
      {
        key: "/admin/music/tracks",
        icon: <CustomerServiceOutlined />,
        label: "曲目",
      },
    ],
  },
  {
    key: "group:posts",
    icon: <FileTextOutlined />,
    label: "文章管理",
    children: [
      { key: "/admin/posts", icon: <FileTextOutlined />, label: "文章" },
      {
        key: "/admin/categories",
        icon: <AppstoreOutlined />,
        label: "分类",
      },
      {
        key: "/admin/settings",
        icon: <SettingOutlined />,
        label: "设置",
      },
    ],
  },
  {
    key: "group:system",
    icon: <SettingOutlined />,
    label: "系统管理",
    children: [
      { key: "/admin/tags", icon: <TagsOutlined />, label: "标签" },
      {
        key: "/admin/menus/front",
        icon: <MenuOutlined />,
        label: "前台菜单管理",
      },
      {
        key: "/admin/menus/admin",
        icon: <MenuOutlined />,
        label: "后台菜单管理",
      },
    ],
  },
];

function iconFor(href: string | null, title: string) {
  const key = `${href ?? ""} ${title}`;
  if (title.includes("音乐") || key.includes("/music"))
    return <CustomerServiceOutlined />;
  if (title.includes("文章") || key.includes("/posts"))
    return <FileTextOutlined />;
  if (title.includes("系统") || key.includes("/settings"))
    return <SettingOutlined />;
  if (key.includes("/categories") && !key.includes("music"))
    return <AppstoreOutlined />;
  if (key.includes("/tags")) return <TagsOutlined />;
  if (key.includes("/menus") || title.includes("菜单"))
    return <MenuOutlined />;
  if (key === "/admin" || title.includes("仪表")) return <DashboardOutlined />;
  return <AppstoreOutlined />;
}

function isAdminHref(href: string | null): href is string {
  return Boolean(href && href.startsWith("/admin"));
}

function toMenuItems(nodes: MenuNode[]): ItemType[] {
  const items: ItemType[] = [];
  for (const n of nodes) {
    if (!n.enabled) continue;
    const childItems = n.children?.length ? toMenuItems(n.children) : [];

    if (childItems.length) {
      items.push({
        key: isAdminHref(n.href) ? n.href : `group:${n.id}`,
        icon: iconFor(n.href, n.title),
        label: n.title,
        children: childItems,
      });
      continue;
    }

    if (isAdminHref(n.href)) {
      items.push({
        key: n.href,
        icon: iconFor(n.href, n.title),
        label: n.title,
      });
    }
  }
  return items;
}

function collectLeafKeys(items: ItemType[], acc: string[] = []): string[] {
  for (const item of items) {
    if (!item || typeof item !== "object" || !("key" in item) || item.key == null)
      continue;
    const key = String(item.key);
    const children = "children" in item ? item.children : undefined;
    if (children?.length) collectLeafKeys(children as ItemType[], acc);
    else if (key.startsWith("/")) acc.push(key);
  }
  return acc;
}

function findOpenKeys(items: ItemType[], selected: string): string[] {
  for (const item of items) {
    if (!item || typeof item !== "object" || !("key" in item) || item.key == null)
      continue;
    const key = String(item.key);
    const children =
      "children" in item ? (item.children as ItemType[] | undefined) : undefined;
    if (!children?.length) continue;
    const leaves = collectLeafKeys(children);
    if (leaves.includes(selected)) {
      return [key, ...findOpenKeys(children, selected)];
    }
  }
  return [];
}

function selectedKey(pathname: string, leafKeys: string[]): string {
  const hit = [...leafKeys]
    .sort((a, b) => b.length - a.length)
    .find((key) =>
      key === "/admin"
        ? pathname === "/admin"
        : pathname === key || pathname.startsWith(`${key}/`),
    );
  return hit ?? "/admin";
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
  const [menuItems, setMenuItems] = useState<ItemType[]>(FALLBACK_ITEMS);
  const [openKeys, setOpenKeys] = useState<string[]>([]);

  const leafKeys = useMemo(() => collectLeafKeys(menuItems), [menuItems]);
  const selected = selectedKey(pathname, leafKeys);

  useEffect(() => {
    if (collapsed) return;
    const keys = findOpenKeys(menuItems, selected);
    setOpenKeys((prev) => Array.from(new Set([...prev, ...keys])));
  }, [collapsed, menuItems, selected]);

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
          const items = toMenuItems(tree);
          setMenuItems(items.length ? items : FALLBACK_ITEMS);
        } catch {
          setMenuItems(FALLBACK_ITEMS);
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
          selectedKeys={[selected]}
          openKeys={collapsed ? [] : openKeys}
          onOpenChange={setOpenKeys}
          items={menuItems}
          onClick={({ key }) => {
            if (String(key).startsWith("/")) router.push(String(key));
          }}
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
