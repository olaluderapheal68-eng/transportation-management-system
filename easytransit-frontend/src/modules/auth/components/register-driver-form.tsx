"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button, LinkButton } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { getErrorMessage } from "@/lib/api";
import {
  hasErrors,
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validatePassword,
  type FieldErrors,
} from "@/lib/validation";
import { authApi } from "../api";

type Errors = FieldErrors<"fullName" | "email" | "password" | "confirm">;

export function RegisterDriverForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);

    const nextErrors: Errors = {
      fullName: validateFullName(fullName),
      email: validateEmail(email),
      password: validatePassword(password),
      confirm: validateConfirmPassword(password, confirm),
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setSubmitting(true);

    try {
      const result = await authApi.registerDriver({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      });
      setSuccessMessage(result.message ?? "Registration successful.");
    } catch (error) {
      setFormError(getErrorMessage(error, "Registration failed. Try again."));
    } finally {
      setSubmitting(false);
    }
  }

  if (successMessage) {
    return (
      <div className="space-y-4">
        <Alert tone="success" title="Account created">
          {successMessage}
        </Alert>
        <p className="text-sm text-ink-soft">
          After you sign in you will add your phone number, vehicle details and photographs, then upload your
          verification documents for an administrator to review.
        </p>
        <LinkButton href="/driver/login" className="w-full">
          Go to sign in
        </LinkButton>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {formError && <Alert tone="error">{formError}</Alert>}

      <TextField
        label="Full name"
        autoComplete="name"
        value={fullName}
        onChange={(event) => setFullName(event.target.value)}
        error={errors.fullName}
      />
      <TextField
        label="Email address"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={errors.email}
      />
      <TextField
        label="Password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters."
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={errors.password}
      />
      <TextField
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        value={confirm}
        onChange={(event) => setConfirm(event.target.value)}
        error={errors.confirm}
      />

      <Button type="submit" loading={submitting} className="w-full">
        Create driver account
      </Button>
    </form>
  );
}
