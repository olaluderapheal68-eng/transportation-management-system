"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DescriptionList, PageHeader, Section } from "@/components/ui/page-header";
import { LoadingBlock } from "@/components/ui/spinner";
import { StatusBadge } from "@/components/ui/status-badge";
import { useToast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { useResource } from "@/lib/hooks/use-resource";
import {
  DOCUMENT_LABELS,
  DOCUMENT_TYPES,
  latestDocumentsByType,
  type DocumentRecord,
} from "@/types/verification";
import { adminApi } from "@/modules/admin/api";
import { ReasonDialog } from "@/modules/admin/components/reason-dialog";

type Dialog = { kind: "document"; document: DocumentRecord } | { kind: "driver" } | null;

function isPdf(url: string): boolean {
  try {
    return new URL(url).pathname.toLowerCase().endsWith(".pdf");
  } catch {
    return false;
  }
}

function DocumentPreview({ record }: { record: DocumentRecord }) {
  const label = DOCUMENT_LABELS[record.documentType];

  return (
    <div className="space-y-2">
      {isPdf(record.documentUrl) ? (
        <div className="flex h-32 items-center justify-center rounded border border-paper-300 bg-paper-200 text-sm text-ink-soft">
          PDF file
        </div>
      ) : (
        <a href={record.documentUrl} target="_blank" rel="noopener noreferrer">
          <img
            src={record.documentUrl}
            alt={`${label} submitted ${formatDateTime(record.submittedAt)}`}
            className="h-48 w-full rounded border border-paper-300 bg-paper-200 object-contain"
          />
        </a>
      )}
      <a
        href={record.documentUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
      >
        Open full file
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </div>
  );
}

export default function AdminDriverReviewPage() {
  const params = useParams<{ driverId: string }>();
  const driverId = params.driverId;
  const toast = useToast();

  const { data, error, loading, reload } = useResource((signal) => adminApi.getDriverDetails(driverId, signal));

  const [dialog, setDialog] = useState<Dialog>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const back = (
    <Link href="/admin/drivers" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Back to verification queue
    </Link>
  );

  if (loading && !data) {
    return (
      <>
        {back}
        <LoadingBlock label="Loading driver details" />
      </>
    );
  }

  if (error || !data) {
    return (
      <>
        {back}
        <Alert
          tone="error"
          title="Could not load this driver"
          action={
            <Button variant="secondary" onClick={reload}>
              Try again
            </Button>
          }
        >
          {error?.message ?? "Unknown error."}
        </Alert>
      </>
    );
  }

  const { driver, vehicle, documents } = data;
  const latest = latestDocumentsByType(documents);
  const latestIds = new Set(Object.values(latest).map((doc) => doc?.id));
  const history = documents.filter((doc) => !latestIds.has(doc.id));

  const outstanding = DOCUMENT_TYPES.filter((type) => latest[type]?.verificationStatus !== "approved");
  const allApproved = outstanding.length === 0;

  async function approveDocument(document: DocumentRecord) {
    setActionError(null);
    setBusy(document.id);
    try {
      const result = await adminApi.reviewDocument(driverId, document.id, { status: "approved" });
      toast.success(result.message);
      reload();
    } catch (caught) {
      setActionError(getErrorMessage(caught, "The document could not be approved."));
    } finally {
      setBusy(null);
    }
  }

  async function approveDriver() {
    setActionError(null);
    setBusy("driver");
    try {
      const result = await adminApi.reviewVerification(driverId, { status: "approved" });
      toast.success(result.message);
      reload();
    } catch (caught) {
      setActionError(getErrorMessage(caught, "The driver could not be approved."));
    } finally {
      setBusy(null);
    }
  }

  async function confirmRejection(reason: string) {
    if (!dialog) return;

    if (dialog.kind === "document") {
      const result = await adminApi.reviewDocument(driverId, dialog.document.id, {
        status: "rejected",
        reviewNotes: reason,
      });
      toast.success(result.message);
    } else {
      const result = await adminApi.reviewVerification(driverId, { status: "rejected", reviewNotes: reason });
      toast.success(result.message);
    }

    setDialog(null);
    reload();
  }

  return (
    <>
      {back}
      <PageHeader
        title={driver.fullName}
        description="Review the details and documents, then approve or reject the driver."
        actions={
          <Button variant="secondary" onClick={reload} loading={loading}>
            Reload
          </Button>
        }
      />

      {actionError && (
        <Alert tone="error" className="mb-5">
          {actionError}
        </Alert>
      )}

      <div className="space-y-6">
        <Section title="Driver">
          <DescriptionList
            items={[
              { label: "Full name", value: driver.fullName },
              { label: "Email address", value: driver.email ?? "Not available" },
              { label: "Phone number", value: driver.phoneNumber },
              { label: "Driver ID", value: <span className="font-mono text-xs">{driver.id}</span> },
            ]}
          />
        </Section>

        <Section title="Vehicle">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div className="space-y-4">
              <DescriptionList
                items={[
                  { label: "Plate number", value: vehicle.plateNumber },
                  { label: "Passenger seats", value: vehicle.passengerSeats },
                  { label: "Verification", value: <StatusBadge status={vehicle.verificationStatus} /> },
                ]}
              />
              {vehicle.verificationNotes && (
                <Alert tone={vehicle.verificationStatus === "rejected" ? "error" : "info"} title="Review notes">
                  {vehicle.verificationNotes}
                </Alert>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { label: "Plate photograph", url: vehicle.plateImageUrl },
                { label: "Vehicle photograph", url: vehicle.carImageUrl },
              ].map((image) => (
                <figure key={image.label}>
                  <figcaption className="mb-1.5 text-sm font-semibold text-night">{image.label}</figcaption>
                  <a href={image.url} target="_blank" rel="noopener noreferrer">
                    <img src={image.url} alt={image.label} className="h-44 w-full rounded border border-paper-300 bg-paper-200 object-cover" />
                  </a>
                </figure>
              ))}
            </div>
          </div>
        </Section>

        <Section
          title="Documents"
          description="Document and photograph links expire after about 10 minutes. Use Reload for fresh links."
        >
          <div className="grid gap-5 lg:grid-cols-3">
            {DOCUMENT_TYPES.map((type) => {
              const record = latest[type];
              return (
                <div key={type} className="flex flex-col gap-3 rounded border border-paper-300 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold">{DOCUMENT_LABELS[type]}</h3>
                    <StatusBadge status={record ? record.verificationStatus : "missing"} />
                  </div>

                  {!record ? (
                    <p className="text-sm text-ink-soft">The driver has not submitted this document.</p>
                  ) : (
                    <>
                      <DocumentPreview record={record} />
                      <p className="text-xs text-ink-soft">Submitted {formatDateTime(record.submittedAt)}</p>
                      {record.reviewedAt && (
                        <p className="text-xs text-ink-soft">Reviewed {formatDateTime(record.reviewedAt)}</p>
                      )}
                      {record.reviewNotes && (
                        <Alert tone="error" title="Rejection reason">
                          {record.reviewNotes}
                        </Alert>
                      )}
                      {record.verificationStatus === "pending" && (
                        <div className="mt-auto flex flex-wrap gap-2 pt-1">
                          <Button onClick={() => approveDocument(record)} loading={busy === record.id}>
                            Approve
                          </Button>
                          <Button variant="secondary" onClick={() => setDialog({ kind: "document", document: record })}>
                            Reject
                          </Button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {history.length > 0 && (
            <details className="mt-5 rounded border border-paper-300 px-4 py-3">
              <summary className="cursor-pointer text-sm font-semibold text-night">
                Earlier submissions ({history.length})
              </summary>
              <ul className="mt-3 divide-y divide-paper-300">
                {history.map((doc) => (
                  <li key={doc.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                    <span>
                      {DOCUMENT_LABELS[doc.documentType]}, submitted {formatDateTime(doc.submittedAt)}
                      {doc.reviewNotes ? `. Reason: ${doc.reviewNotes}` : ""}
                    </span>
                    <span className="flex items-center gap-3">
                      <StatusBadge status={doc.verificationStatus} />
                      <a href={doc.documentUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand hover:underline">
                        Open
                      </a>
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </Section>

        <Section title="Final decision">
          <div className="space-y-4">
            <p className="text-sm text-ink-soft">
              Approving the driver lets them go online and publish journeys. Both decisions are recorded in the
              administrator audit log and shown to the driver.
            </p>

            {!allApproved && vehicle.verificationStatus !== "approved" && (
              <Alert tone="info">
                Approve all three latest documents before approving the driver. Still outstanding:{" "}
                {outstanding.map((type) => DOCUMENT_LABELS[type].toLowerCase()).join(", ")}.
              </Alert>
            )}

            <Alert tone="warning" title="Rejecting a document rejects the driver">
              The backend marks the whole vehicle verification as rejected as soon as any single document is rejected.
              The driver can then upload a replacement, which returns them to the pending queue.
            </Alert>

            <div className="flex flex-wrap gap-3">
              <Button
                onClick={approveDriver}
                loading={busy === "driver"}
                disabled={!allApproved || vehicle.verificationStatus === "approved"}
              >
                {vehicle.verificationStatus === "approved" ? "Driver approved" : "Approve driver"}
              </Button>
              <Button variant="danger" onClick={() => setDialog({ kind: "driver" })}>
                Reject driver
              </Button>
            </div>
          </div>
        </Section>
      </div>

      <ReasonDialog
        open={dialog !== null}
        title={dialog?.kind === "document" ? `Reject ${DOCUMENT_LABELS[dialog.document.documentType].toLowerCase()}` : "Reject driver"}
        description={
          dialog?.kind === "document"
            ? "The driver sees this reason. Rejecting a document also marks the driver's vehicle verification as rejected."
            : "The driver sees this reason and can resubmit their documents."
        }
        confirmLabel={dialog?.kind === "document" ? "Reject document" : "Reject driver"}
        onConfirm={confirmRejection}
        onClose={() => setDialog(null)}
      />
    </>
  );
}
