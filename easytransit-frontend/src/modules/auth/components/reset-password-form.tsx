"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Button, LinkButton } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { getErrorMessage } from "@/lib/api";
import { hasErrors, validateConfirmPassword, validatePassword, type FieldErrors } from "@/lib/validation";
import { authApi } from "../api";

type Errors = FieldErrors<"password" | "confirm">;
type TokenState =
  | { kind: "checking" }
  | { kind: "ready"; token: string }
  | { kind: "invalid"; reason: string };

/**
 * Supabase appends the recovery session to the redirect URL as a hash fragment
 * (#access_token=...&type=recovery). The backend expects that access token in
 * the request body, so it is read here and removed from the address bar.
 */
function readRecoveryToken(): TokenState {
  const hash = window.location.hash.replace(/^#/, "");
  const query = new URLSearchParams(window.location.search);
  const params = new URLSearchParams(hash);

  const errorDescription = params.get("error_description") ?? params.get("error");
  if (errorDescription) {
    return {
      kind: "invalid",
      reason: `${errorDescription.replace(/\+/g, " ")}. Request a new reset link.`,
    };
  }

  const token = params.get("access_token");

  if (token) {
    window.history.replaceState(null, "", window.location.pathname);
    return { kind: "ready", token };
  }

  if (query.get("code")) {
    return {
      kind: "invalid",
      reason:
        "This reset link uses a code-based flow that the backend does not support. Check the Supabase email template and redirect settings, then request a new link.",
    };
  }

  return {
    kind: "invalid",
    reason: "This page must be opened from the password reset email. Request a new reset link to continue.",
  };
}

export function ResetPasswordForm({ role }: { role: "driver" | "admin" }) {
  const router = useRouter();
  const [tokenState, setTokenState] = useState<TokenState>({ kind: "checking" });
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setTokenState(readRecoveryToken());

    const onHashChange = () => setTokenState(readRecoveryToken());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (tokenState.kind !== "ready") return;
    setFormError(null);

    const nextErrors: Errors = {
      password: validatePassword(password),
      confirm: validateConfirmPassword(password, confirm),
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setSubmitting(true);

    try {
      const request = role === "admin" ? authApi.resetAdminPassword : authApi.resetDriverPassword;
      await request({ accessToken: tokenState.token, newPassword: password });
      router.replace(`/${role}/login?reset=1`);
    } catch (caught) {
      setFormError(getErrorMessage(caught, "The password could not be updated. Request a new reset link."));
      setSubmitting(false);
    }
  }

  if (tokenState.kind === "checking") return null;

  if (tokenState.kind === "invalid") {
    return (
      <div className="space-y-4">
        <Alert tone="error" title="Reset link not usable">
          {tokenState.reason}
        </Alert>
        <LinkButton href={`/${role}/forgot-password`} className="w-full">
          Request a new link
        </LinkButton>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {formError && <Alert tone="error">{formError}</Alert>}
      <TextField
        label="New password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters."
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={errors.password}
      />
      <TextField
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
        value={confirm}
        onChange={(event) => setConfirm(event.target.value)}
        error={errors.confirm}
      />
      <Button type="submit" loading={submitting} className="w-full">
        Update password
      </Button>
    </form>
  );
}
