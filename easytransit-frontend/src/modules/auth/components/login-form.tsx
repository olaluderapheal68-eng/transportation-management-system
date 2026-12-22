"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { getErrorMessage } from "@/lib/api";
import { hasErrors, validateEmail, type FieldErrors } from "@/lib/validation";
import { useAuth } from "../auth-context";
import { safeNextPath } from "../role-guard";

type Errors = FieldErrors<"email" | "password">;

export function LoginForm({ role }: { role: "driver" | "admin" }) {
  const router = useRouter();
  const params = useSearchParams();
  const { loginDriver, loginAdmin } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const expired = params.get("expired") === "1";
  const reset = params.get("reset") === "1";

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);

    const nextErrors: Errors = {
      email: validateEmail(email),
      password: password ? undefined : "Enter your password.",
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setSubmitting(true);

    try {
      const login = role === "admin" ? loginAdmin : loginDriver;
      await login({ email: email.trim(), password });
      router.replace(safeNextPath(params.get("next"), role));
    } catch (error) {
      setFormError(getErrorMessage(error, "Sign in failed. Try again."));
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {expired && <Alert tone="warning">Your session has ended. Sign in again to continue.</Alert>}
      {reset && <Alert tone="success">Password updated. Sign in with your new password.</Alert>}
      {formError && <Alert tone="error">{formError}</Alert>}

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
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={errors.password}
      />

      <div className="flex justify-end">
        <Link href={`/${role}/forgot-password`} className="text-sm font-semibold text-brand hover:underline">
          Forgot password?
        </Link>
      </div>

      <Button type="submit" loading={submitting} className="w-full">
        Sign in
      </Button>
    </form>
  );
}
