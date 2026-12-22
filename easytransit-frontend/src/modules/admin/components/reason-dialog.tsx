"use client";

import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextAreaField } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { getErrorMessage } from "@/lib/api";

/** Collects the rejection reason the backend requires before it accepts a rejection. */
export function ReasonDialog({
  open,
  title,
  description,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: (reason: string) => Promise<void>;
  onClose: () => void;
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setReason("");
      setError(undefined);
      setFormError(null);
    }
  }, [open]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();

    if (!reason.trim()) {
      setError("Enter a reason. The driver will see it.");
      return;
    }

    setError(undefined);
    setFormError(null);
    setSubmitting(true);

    try {
      await onConfirm(reason.trim());
    } catch (caught) {
      setFormError(getErrorMessage(caught, "The decision could not be saved."));
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
  }

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <p className="text-sm text-ink-soft">{description}</p>
        {formError && <Alert tone="error">{formError}</Alert>}
        <TextAreaField
          label="Reason for rejection"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          error={error}
          autoFocus
        />
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" loading={submitting}>
            {confirmLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
