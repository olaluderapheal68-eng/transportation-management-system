"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { getErrorMessage } from "@/lib/api";
import { validateEmail } from "@/lib/validation";
import { authApi } from "../api";

export function ForgotPasswordForm({ role }: { role: "driver" | "admin" }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);

    const validation = validateEmail(email);
    setError(validation);
    if (validation) return;

    setSubmitting(true);

    try {
      const request = role === "admin" ? authApi.forgotAdminPassword : authApi.forgotDriverPassword;
      const result = await request(email.trim());
      setSentMessage(result.message);
    } catch (caught) {
      setFormError(getErrorMessage(caught, "The reset request failed. Try again."));
    } finally {
      setSubmitting(false);
    }
  }

  if (sentMessage) {
    return (
      <Alert tone="success" title="Check your email">
        {sentMessage} Open the link in the email on this device to choose a new password.
      </Alert>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {formError && <Alert tone="error">{formError}</Alert>}
      <TextField
        label="Email address"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={error}
      />
      <Button type="submit" loading={submitting} className="w-full">
        Send reset link
      </Button>
    </form>
  );
}
