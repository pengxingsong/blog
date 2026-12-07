import { AntdProviders } from "@/components/admin/antd-providers";
import { AdminShell } from "@/components/admin/admin-shell";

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
