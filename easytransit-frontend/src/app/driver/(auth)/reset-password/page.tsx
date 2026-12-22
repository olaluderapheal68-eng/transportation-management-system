import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/modules/auth/components/auth-shell";
import { ResetPasswordForm } from "@/modules/auth/components/reset-password-form";

export const metadata: Metadata = { title: "Choose a new password" };

export default function Page() {
  return (
    <AuthShell
      audience="driver"
      title="Choose a new password"
      description="Set a new password for your Driver account."
      footer={
        <Link href="/driver/login" className="font-semibold text-brand hover:underline">
          Back to sign in
        </Link>
      }
    >
      <ResetPasswordForm role="driver" />
    </AuthShell>
  );
}
