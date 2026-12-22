"use client";

import { AppShell } from "@/components/layout/app-shell";
import { DRIVER_NAV } from "@/config/navigation";
import { RoleGuard } from "@/modules/auth/role-guard";
import { DriverProvider } from "@/modules/driver/driver-context";

export default function DriverPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard role="driver">
      <DriverProvider>
        <AppShell nav={DRIVER_NAV} portalLabel="Driver portal">
          {children}
        </AppShell>
      </DriverProvider>
    </RoleGuard>
  );
}
