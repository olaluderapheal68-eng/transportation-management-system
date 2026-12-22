import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/modules/auth/components/auth-shell";
import { LoginForm } from "@/modules/auth/components/login-form";
import { RedirectIfSignedIn } from "@/modules/auth/role-guard";

export const metadata: Metadata = { title: "Driver sign in" };

export default function Page() {
  return (
    <RedirectIfSignedIn role="driver">
      <AuthShell
        audience="driver"
        title="Driver sign in"
        description="Sign in to manage your vehicle, verification and journeys."
        footer={<>New driver? <Link href="/driver/register" className="font-semibold text-brand hover:underline">Create a driver account</Link></>}
      >
        <Suspense fallback={null}>
          <LoginForm role="driver" />
        </Suspense>
      </AuthShell>
    </RedirectIfSignedIn>
  );
}
