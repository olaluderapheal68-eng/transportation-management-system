"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { FullPageLoader } from "@/components/ui/spinner";
import { homePathForRole, loginPathForRole, useAuth } from "./auth-context";
import type { Role } from "@/types/api";

/** Client-side route protection. The backend still enforces roles on every request. */
export function RoleGuard({ role, children }: { role: Role; children: React.ReactNode }) {
  const { status, session } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const allowed = status === "authenticated" && session?.user.role === role;
  const wasAuthenticated = useRef(false);

  useEffect(() => {
    if (status === "loading") return undefined;

    if (status === "authenticated") {
      wasAuthenticated.current = true;

      if (session && session.user.role !== role) {
        router.replace(homePathForRole(session.user.role));
      }
      return undefined;
    }

    // Unauthenticated on first load: send the person to sign in and come back afterwards.
    if (!wasAuthenticated.current) {
      router.replace(`${loginPathForRole(role)}?next=${encodeURIComponent(pathname)}`);
      return undefined;
    }

    // The session ended while this page was open. Sign out and session expiry
    // navigate on their own (keeping their own messages); this timer only
    // covers other cases, such as signing out in another browser tab.
    const timer = setTimeout(() => router.replace(loginPathForRole(role)), 600);
    return () => clearTimeout(timer);
  }, [status, session, role, router, pathname]);

  if (!allowed) return <FullPageLoader label="Checking your session" />;

  return <>{children}</>;
}

/** Redirects people who are already signed in away from login and registration pages. */
export function RedirectIfSignedIn({ role, children }: { role: Role; children: React.ReactNode }) {
  const { status, session } = useAuth();
  const router = useRouter();

  const matches = status === "authenticated" && session?.user.role === role;

  useEffect(() => {
    if (matches) router.replace(homePathForRole(role));
  }, [matches, role, router]);

  if (status === "loading" || matches) return <FullPageLoader label="Loading" />;

  return <>{children}</>;
}

/** Only same-role internal paths are accepted as post-login destinations. */
export function safeNextPath(next: string | null, role: Role): string {
  const prefix = role === "admin" ? "/admin" : "/driver";

  if (
    next &&
    next.startsWith(prefix) &&
    !next.startsWith("//") &&
    !/\/(login|register|forgot-password|reset-password)(\/|$)/.test(next)
  ) {
    return next;
  }

  return prefix;
}
