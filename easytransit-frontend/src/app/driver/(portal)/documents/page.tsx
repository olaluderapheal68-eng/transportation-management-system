"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button, LinkButton } from "@/components/ui/button";
import { FileField } from "@/components/ui/file-field";
import { PageHeader, Section } from "@/components/ui/page-header";
import { LoadingBlock } from "@/components/ui/spinner";
import { StatusBadge } from "@/components/ui/status-badge";
import { useToast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { useResource } from "@/lib/hooks/use-resource";
import { DOCUMENT_MIME_TYPES, MAX_DOCUMENT_BYTES, validateFile } from "@/lib/validation";
import { DOCUMENT_FIELDS, DOCUMENT_LABELS, type DocumentType } from "@/types/verification";
import { driverApi } from "@/modules/driver/api";
import { useDriver } from "@/modules/driver/driver-context";
import { summarizeDocuments } from "@/modules/driver/verification";
import { ProfileStateGate } from "@/modules/driver/components/profile-state";

const ACCEPT = DOCUMENT_MIME_TYPES.join(",");

export default function DriverDocumentsPage() {
  const toast = useToast();
  const { profile, reload: reloadProfile } = useDriver();
  const documents = useResource((signal) => driverApi.getDocuments(signal), Boolean(profile));

  const [files, setFiles] = useState<Partial<Record<DocumentType, File | null>>>({});
  const [errors, setErrors] = useState<Partial<Record<DocumentType, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!profile) {
    return (
      <>
        <PageHeader title="Documents" />
        <ProfileStateGate />
        <div className="mt-4">
          <LinkButton href="/driver/profile" variant="secondary">
            Go to profile
          </LinkButton>
        </div>
      </>
    );
  }

  const summary = documents.data ? summarizeDocuments(documents.data) : [];
  const history = documents.data
    ? documents.data.filter((doc) => !summary.some((item) => item.record?.id === doc.id))
    : [];
  const hasUploadable = summary.some((item) => item.state === "missing" || item.state === "rejected");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);

    const chosen = summary
      .filter((item) => (item.state === "missing" || item.state === "rejected") && files[item.type])
      .map((item) => item.type);

    const nextErrors: Partial<Record<DocumentType, string>> = {};
    for (const type of chosen) {
      const problem = validateFile(files[type], {
        allowed: DOCUMENT_MIME_TYPES,
        maxBytes: MAX_DOCUMENT_BYTES,
        label: DOCUMENT_LABELS[type],
        required: true,
      });
      if (problem) nextErrors[type] = problem;
    }
    setErrors(nextErrors);

    if (chosen.length === 0) {
      setFormError("Choose at least one document to submit.");
      return;
    }
    if (Object.keys(nextErrors).length > 0) return;

    const formData = new FormData();
    for (const type of chosen) {
      formData.append(DOCUMENT_FIELDS[type], files[type] as File);
    }

    setSubmitting(true);

    try {
      const result = await driverApi.submitDocuments(formData);
      toast.success(result.message);
      setFiles({});
      documents.reload();
      reloadProfile();
    } catch (error) {
      setFormError(getErrorMessage(error, "The documents could not be submitted."));
    } finally {
      setSubmitting(false);
    }
  }

  const vehicleStatus = profile.vehicle.verificationStatus;

  return (
    <>
      <PageHeader
        title="Verification documents"
        description="Submit your driver's licence, an identity document and your vehicle papers. An administrator approves each one."
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <span className="text-sm font-semibold text-night">Overall verification</span>
        <StatusBadge status={vehicleStatus} />
      </div>

      {vehicleStatus === "rejected" && (
        <Alert tone="error" title="Verification rejected" className="mb-5">
          {profile.vehicle.verificationNotes ?? "An administrator rejected your verification."} Upload a replacement
          for each rejected document below.
        </Alert>
      )}
      {vehicleStatus === "approved" && (
        <Alert tone="success" className="mb-5">
          You are verified. Approved documents cannot be replaced.
        </Alert>
      )}

      {documents.loading && !documents.data && <LoadingBlock label="Loading documents" />}
      {documents.error && (
        <Alert
          tone="error"
          className="mb-5"
          action={
            <Button variant="secondary" onClick={documents.reload}>
              Try again
            </Button>
          }
        >
          {documents.error.message}
        </Alert>
      )}

      {documents.data && (
        <form onSubmit={onSubmit} noValidate className="space-y-6">
          {formError && <Alert tone="error">{formError}</Alert>}

          <div className="grid gap-4 md:grid-cols-3">
            {summary.map((item) => {
              const canUpload = item.state === "missing" || item.state === "rejected";
              return (
                <Section key={item.type} title={DOCUMENT_LABELS[item.type]}>
                  <div className="space-y-3">
                    <StatusBadge status={item.state} />

                    {item.record && (
                      <p className="text-xs text-ink-soft">Submitted {formatDateTime(item.record.submittedAt)}</p>
                    )}

                    {item.state === "rejected" && item.record?.reviewNotes && (
                      <Alert tone="error" title="Reason for rejection">
                        {item.record.reviewNotes}
                      </Alert>
                    )}
                    {item.state === "pending" && (
                      <p className="text-sm text-ink-soft">Waiting for an administrator. You cannot replace it while it is under review.</p>
                    )}
                    {item.state === "approved" && item.record?.reviewedAt && (
                      <p className="text-sm text-ink-soft">Approved {formatDateTime(item.record.reviewedAt)}.</p>
                    )}

                    {item.record && (
                      <a
                        href={item.record.documentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
                      >
                        Open submitted file
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}

                    {canUpload && (
                      <FileField
                        label={item.state === "rejected" ? "Replacement file" : "File"}
                        accept={ACCEPT}
                        file={files[item.type] ?? null}
                        onChange={(file) => setFiles((current) => ({ ...current, [item.type]: file }))}
                        error={errors[item.type]}
                        hint="PDF, JPG, PNG or WEBP, up to 10 MB."
                      />
                    )}
                  </div>
                </Section>
              );
            })}
          </div>

          {hasUploadable && (
            <div className="flex justify-end">
              <Button type="submit" loading={submitting}>
                Submit documents
              </Button>
            </div>
          )}

          {history.length > 0 && (
            <details className="rounded-md border border-paper-300 bg-white px-5 py-3">
              <summary className="cursor-pointer text-sm font-semibold text-night">
                Earlier submissions ({history.length})
              </summary>
              <ul className="mt-3 divide-y divide-paper-300">
                {history.map((doc) => (
                  <li key={doc.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                    <span>
                      {DOCUMENT_LABELS[doc.documentType]}, submitted {formatDateTime(doc.submittedAt)}
                      {doc.reviewNotes ? ` (${doc.reviewNotes})` : ""}
                    </span>
                    <StatusBadge status={doc.verificationStatus} />
                  </li>
                ))}
              </ul>
            </details>
          )}
        </form>
      )}
    </>
  );
}
