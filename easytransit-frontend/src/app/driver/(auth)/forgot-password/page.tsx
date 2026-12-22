import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/modules/auth/components/auth-shell";
import { ForgotPasswordForm } from "@/modules/auth/components/forgot-password-form";
import { RedirectIfSignedIn } from "@/modules/auth/role-guard";

export const metadata: Metadata = { title: "Forgot password" };

export default function Page() {
  return (
    <RedirectIfSignedIn role="driver">
      <AuthShell
        audience="driver"
        title="Reset your password"
        description="Enter the email address on your Driver account and we will send a reset link."
        footer={
          <Link href="/driver/login" className="font-semibold text-brand hover:underline">
            Back to sign in
          </Link>
        }
      >
        <ForgotPasswordForm role="driver" />
      </AuthShell>
    </RedirectIfSignedIn>
  );
}
