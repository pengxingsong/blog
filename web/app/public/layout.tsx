import { Suspense } from "react";
import { PlayerBar } from "@/components/public/player-bar";
import { PlayerProvider } from "@/components/public/player-context";
import {
  Sidebar,
  type PublicMenuNode,
} from "@/components/public/sidebar";
import { Topbar } from "@/components/public/topbar";
import { apiGet, type SiteSettings } from "@/lib/api";

async function loadSettings(): Promise<SiteSettings> {
  try {
    return await apiGet<SiteSettings>("/api/settings");
  } catch {
    return {
      siteName: "内容站",
      description: null,
      defaultTheme: "tinglizhi-dark",
    };
  }
}

async function loadMenus(): Promise<PublicMenuNode[]> {
  try {
    return await apiGet<PublicMenuNode[]>("/api/menus");
  } catch {
    return [];
  }
}

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, menus] = await Promise.all([loadSettings(), loadMenus()]);

  return (
    <PlayerProvider>
      <div
        style={{
          display: "flex",
          height: "100vh",
          overflow: "hidden",
          background: "var(--bg)",
          color: "var(--text)",
        }}
      >
        <Sidebar siteName={settings.siteName} menus={menus} />
        <div
          style={{
            flex: 1,
            minWidth: 0,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          <Suspense
            fallback={
              <div
                style={{
                  height: "3.5rem",
                  borderBottom: "1px solid var(--border)",
                }}
              />
            }
          >
            <Topbar />
          </Suspense>
          <main
            style={{
              flex: 1,
              minHeight: 0,
              overflow: "auto",
              padding: "1.5rem 1.25rem 5.5rem",
            }}
          >
            {children}
          </main>
        </div>
        <PlayerBar />
      </div>
    </PlayerProvider>
  );
}
