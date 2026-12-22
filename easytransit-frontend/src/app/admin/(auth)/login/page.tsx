import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/modules/auth/components/auth-shell";
import { LoginForm } from "@/modules/auth/components/login-form";
import { RedirectIfSignedIn } from "@/modules/auth/role-guard";

export const metadata: Metadata = { title: "Administrator sign in" };

export default function Page() {
  return (
    <RedirectIfSignedIn role="admin">
      <AuthShell
        audience="admin"
        title="Administrator sign in"
        description="Sign in with your administrator account."
        footer={<>Administrator accounts are created by the platform team.</>}
      >
        <Suspense fallback={null}>
          <LoginForm role="admin" />
        </Suspense>
      </AuthShell>
    </RedirectIfSignedIn>
  );
}
