"use client";

import { AppShell } from "@/components/layout/app-shell";
import { ADMIN_NAV } from "@/config/navigation";
import { RoleGuard } from "@/modules/auth/role-guard";

export default function AdminPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard role="admin">
      <AppShell nav={ADMIN_NAV} portalLabel="Administrator portal">
        {children}
      </AppShell>
    </RoleGuard>
  );
}
