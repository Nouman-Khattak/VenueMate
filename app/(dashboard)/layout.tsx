import { AppShell } from "@/components/layout/app-shell";
import { requireAdminUser } from "@/lib/auth/session";

export default async function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdminUser();

  return <AppShell user={user}>{children}</AppShell>;
}
