"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DescriptionList, PageHeader, Section } from "@/components/ui/page-header";
import { LoadingBlock } from "@/components/ui/spinner";
import { getErrorMessage } from "@/lib/api";
import { useResource } from "@/lib/hooks/use-resource";
import { adminApi } from "@/modules/admin/api";
import { authApi } from "@/modules/auth/api";
import { useAuth } from "@/modules/auth/auth-context";

export default function AdminSettingsPage() {
  const { logout } = useAuth();
  const { data, error, loading, reload } = useResource((signal) => adminApi.getProfile(signal));

  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  async function sendReset() {
    if (!data) return;
    setResetError(null);
    setSent(null);
    setSending(true);

    try {
      const result = await authApi.forgotAdminPassword(data.email);
      setSent(result.message);
    } catch (caught) {
      setResetError(getErrorMessage(caught, "The reset email could not be requested."));
    } finally {
      setSending(false);
    }
  }

  async function signOut() {
    setSigningOut(true);
    await logout();
  }

  return (
    <>
      <PageHeader title="Settings" description="Your administrator account." />

      <div className="space-y-6">
        <Section title="Administrator profile">
          {loading && !data && <LoadingBlock label="Loading profile" />}
          {error && (
            <Alert
              tone="error"
              action={
                <Button variant="secondary" onClick={reload}>
                  Try again
                </Button>
              }
            >
              {error.message}
            </Alert>
          )}
          {data && (
            <DescriptionList
              items={[
                { label: "Email address", value: data.email },
                { label: "Role", value: data.role },
                { label: "Account ID", value: <span className="font-mono text-xs">{data.id}</span> },
              ]}
            />
          )}
        </Section>

        <Section
          title="Password"
          description="The backend has no change-password endpoint, so you change it through a reset link sent to your email."
        >
          {sent && (
            <Alert tone="success" className="mb-4">
              {sent}
            </Alert>
          )}
          {resetError && (
            <Alert tone="error" className="mb-4">
              {resetError}
            </Alert>
          )}
          <Button variant="secondary" onClick={sendReset} loading={sending} disabled={!data}>
            Email me a password reset link
          </Button>
        </Section>

        <Section title="Session">
          <p className="mb-4 text-sm text-ink-soft">Signing out also ends this session on the server.</p>
          <Button variant="secondary" onClick={signOut} loading={signingOut}>
            Sign out
          </Button>
        </Section>
      </div>
    </>
  );
}
