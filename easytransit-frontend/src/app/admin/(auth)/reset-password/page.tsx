import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/modules/auth/components/auth-shell";
import { ResetPasswordForm } from "@/modules/auth/components/reset-password-form";

export const metadata: Metadata = { title: "Choose a new password" };

export default function Page() {
  return (
    <AuthShell
      audience="admin"
      title="Choose a new password"
      description="Set a new password for your Administrator account."
      footer={
        <Link href="/admin/login" className="font-semibold text-brand hover:underline">
          Back to sign in
        </Link>
      }
    >
      <ResetPasswordForm role="admin" />
    </AuthShell>
  );
}
