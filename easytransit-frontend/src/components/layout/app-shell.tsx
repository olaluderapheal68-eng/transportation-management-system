"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileCheck2,
  LayoutDashboard,
  LogOut,
  Menu,
  Radio,
  Route as RouteIcon,
  Settings,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { useAuth } from "@/modules/auth/auth-context";
import type { NavItem } from "@/config/navigation";

const icons: Record<NavItem["icon"], React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  users: Users,
  settings: Settings,
  profile: UserRound,
  documents: FileCheck2,
  availability: Radio,
  route: RouteIcon,
};

function isActive(pathname: string, item: NavItem): boolean {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function AppShell({
  nav,
  portalLabel,
  children,
}: {
  nav: NavItem[];
  portalLabel: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { session, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  async function onLogout() {
    setSigningOut(true);
    await logout();
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-night text-paper">
      <div className="flex h-16 items-center justify-between px-5">
        <Link href="/" aria-label="EasyTransit home">
          <Logo tone="light" className="h-8" />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
          className="rounded p-1.5 text-night-200 hover:bg-night-700 lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <p className="px-5 pb-2 pt-3 text-xs font-semibold text-night-300">{portalLabel}</p>

      <nav aria-label={`${portalLabel} navigation`} className="flex-1 space-y-0.5 px-3">
        {nav.map((item) => {
          const Icon = icons[item.icon];
          const active = isActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded border-l-[3px] px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "border-leaf bg-night-700 text-white"
                  : "border-transparent text-night-200 hover:bg-night-700/60 hover:text-white",
              )}
            >
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-night-700 p-4">
        <p className="truncate text-xs text-night-300" title={session?.user.email}>
          {session?.user.email}
        </p>
        <button
          type="button"
          onClick={onLogout}
          disabled={signingOut}
          className="mt-2 flex w-full items-center gap-2.5 rounded px-3 py-2 text-sm font-medium text-night-200 hover:bg-night-700/60 hover:text-white disabled:opacity-60"
        >
          <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
          {signingOut ? "Signing out" : "Sign out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-night/60" onClick={() => setOpen(false)} aria-hidden="true" />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw]">{sidebar}</aside>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-paper-300 bg-paper px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open navigation"
            className="rounded p-1.5 text-night hover:bg-paper-200"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <Logo className="h-8" />
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-9">{children}</main>
      </div>
    </div>
  );
}
