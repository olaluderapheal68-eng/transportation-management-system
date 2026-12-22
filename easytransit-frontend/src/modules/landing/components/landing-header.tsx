"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { LinkButton } from "@/components/ui/button";
import { homePathForRole, useAuth } from "@/modules/auth/auth-context";
import { NavMenu, NavMenuItem } from "./nav-menu";

const LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#why", label: "Why EasyTransit" },
  { href: "#portals", label: "Portals" },
  { href: "#faq", label: "FAQ" },
];

export function LandingHeader() {
  const { status, session } = useAuth();
  const [open, setOpen] = useState(false);

  const signedIn = status === "authenticated" && session;
  const dashboardHref = signedIn ? homePathForRole(session.user.role) : "/";

  return (
    <header className="sticky top-0 z-40 border-b border-paper-300 bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-8">
        <Link href="/" aria-label="EasyTransit home">
          <Logo className="h-8" />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded px-3 py-2 text-sm font-semibold text-ink-soft hover:bg-paper-200 hover:text-night"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {signedIn ? (
            <LinkButton href={dashboardHref}>Open dashboard</LinkButton>
          ) : (
            <>
              <NavMenu label="Log in" tone="ghost">
                <NavMenuItem href="/driver/login" title="Driver log in" description="Manage your vehicle, documents and journeys." />
                <NavMenuItem href="/admin/login" title="Administrator log in" description="Review driver verification requests." />
              </NavMenu>
              <NavMenu label="Sign up" tone="primary">
                <NavMenuItem href="/driver/register" title="Sign up as a driver" description="Create an account and start verification." />
                <p className="px-3 py-2.5 text-xs text-ink-soft">
                  Administrator accounts are issued by the EasyTransit team, so there is no public admin sign-up.
                </p>
              </NavMenu>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="rounded p-2 text-night hover:bg-paper-200 lg:hidden"
        >
          {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-paper-300 bg-paper px-4 pb-6 pt-3 lg:hidden">
          <nav aria-label="Primary mobile" className="flex flex-col">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded px-2 py-3 text-base font-semibold text-night hover:bg-paper-200"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 space-y-5 border-t border-paper-300 pt-5">
            {signedIn ? (
              <LinkButton href={dashboardHref} className="w-full">
                Open dashboard
              </LinkButton>
            ) : (
              <>
                <div>
                  <p className="mb-2 text-xs font-semibold text-ink-faint">Drivers</p>
                  <div className="grid grid-cols-2 gap-3">
                    <LinkButton href="/driver/login" variant="secondary">Log in</LinkButton>
                    <LinkButton href="/driver/register">Sign up</LinkButton>
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-xs font-semibold text-ink-faint">Administrators</p>
                  <LinkButton href="/admin/login" variant="secondary" className="w-full">
                    Administrator log in
                  </LinkButton>
                  <p className="mt-2 text-xs text-ink-soft">Administrator accounts are issued by the EasyTransit team.</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
