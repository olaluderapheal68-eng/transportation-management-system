import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/modules/auth/components/auth-shell";
import { RegisterDriverForm } from "@/modules/auth/components/register-driver-form";
import { RedirectIfSignedIn } from "@/modules/auth/role-guard";

export const metadata: Metadata = { title: "Create driver account" };

export default function Page() {
  return (
    <RedirectIfSignedIn role="driver">
      <AuthShell
        audience="driver"
        title="Create a driver account"
        description="Start with your name and email. You will add vehicle details and documents after signing in."
        footer={
          <>
            Already registered?{" "}
            <Link href="/driver/login" className="font-semibold text-brand hover:underline">
              Sign in
            </Link>
          </>
        }
      >
        <RegisterDriverForm />
      </AuthShell>
    </RedirectIfSignedIn>
  );
}
