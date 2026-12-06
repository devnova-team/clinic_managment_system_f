import DashboardLayout from "@/components/layout/DashboardLayout";
import RoleGuard from "@/features/auth/components/RoleGuard";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";
export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
return (
  <LocaleProvider>
    <RoleGuard>
      <DashboardLayout>{children}</DashboardLayout>
    </RoleGuard>
  </LocaleProvider>
);
}
