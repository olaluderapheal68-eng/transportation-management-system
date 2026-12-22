import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/modules/auth/components/auth-shell";
import { ForgotPasswordForm } from "@/modules/auth/components/forgot-password-form";
import { RedirectIfSignedIn } from "@/modules/auth/role-guard";

export const metadata: Metadata = { title: "Forgot password" };

export default function Page() {
  return (
    <RedirectIfSignedIn role="admin">
      <AuthShell
        audience="admin"
        title="Reset your password"
        description="Enter the email address on your Administrator account and we will send a reset link."
        footer={
          <Link href="/admin/login" className="font-semibold text-brand hover:underline">
            Back to sign in
          </Link>
        }
      >
        <ForgotPasswordForm role="admin" />
      </AuthShell>
    </RedirectIfSignedIn>
  );
}
