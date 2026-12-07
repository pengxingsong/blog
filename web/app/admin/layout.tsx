import type { Metadata } from "next";
import { AntdProviders } from "@/components/admin/antd-providers";
import { AdminShell } from "@/components/admin/admin-shell";
import { loadSiteName } from "@/lib/site-name";

export async function generateMetadata(): Promise<Metadata> {
  const siteName = await loadSiteName();
  return {
    title: { absolute: `${siteName}-后台` },
  };
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AntdProviders>
      <AdminShell>{children}</AdminShell>
    </AntdProviders>
  );
}
