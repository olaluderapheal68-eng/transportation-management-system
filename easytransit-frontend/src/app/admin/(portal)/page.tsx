"use client";

import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PageHeader, Section } from "@/components/ui/page-header";
import { LoadingBlock } from "@/components/ui/spinner";
import { useResource } from "@/lib/hooks/use-resource";
import { adminApi } from "@/modules/admin/api";
import { PendingQueue } from "@/modules/admin/components/pending-queue";

const PREVIEW_LIMIT = 6;

export default function AdminDashboardPage() {
  const { data, error, loading, reload } = useResource((signal) => adminApi.getPendingDrivers(signal));

  const drivers = data?.drivers ?? [];
  const waitingOnUploads = drivers.filter((driver) => driver.documents.some((doc) => doc.status === "missing")).length;
  const documentsToReview = drivers.reduce(
    (total, driver) => total + driver.documents.filter((doc) => doc.status === "pending").length,
    0,
  );

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Driver verification is the workload the backend currently exposes to administrators."
        actions={
          <Button variant="secondary" onClick={reload} loading={loading && Boolean(data)}>
            Refresh
          </Button>
        }
      />

      {loading && !data && <LoadingBlock label="Loading the verification queue" />}

      {error && (
        <Alert
          tone="error"
          title="Could not load the verification queue"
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
        <>
          <dl className="mb-6 grid gap-px overflow-hidden rounded-md border border-paper-300 bg-paper-300 sm:grid-cols-3">
            {[
              { label: "Drivers awaiting a decision", value: data.totalDrivers },
              { label: "Documents waiting for review", value: documentsToReview },
              { label: "Drivers who still need to upload", value: waitingOnUploads },
            ].map((item) => (
              <div key={item.label} className="bg-white px-5 py-4">
                <dd className="font-heading text-3xl font-extrabold text-night">{item.value}</dd>
                <dt className="mt-1 text-sm text-ink-soft">{item.label}</dt>
              </div>
            ))}
          </dl>

          <Section
            title="Verification queue"
            actions={
              <Link href="/admin/drivers" className="text-sm font-semibold text-brand hover:underline">
                Open full queue
              </Link>
            }
          >
            <PendingQueue drivers={drivers.slice(0, PREVIEW_LIMIT)} />
            {drivers.length > PREVIEW_LIMIT && (
              <p className="mt-4 text-sm text-ink-soft">
                Showing {PREVIEW_LIMIT} of {drivers.length}.
              </p>
            )}
          </Section>
        </>
      )}
    </>
  );
}
