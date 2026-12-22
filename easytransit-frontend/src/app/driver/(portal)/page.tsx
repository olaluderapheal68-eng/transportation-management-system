"use client";

import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { LinkButton } from "@/components/ui/button";
import { PageHeader, Section } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { LoadingBlock } from "@/components/ui/spinner";
import { DOCUMENT_LABELS } from "@/types/verification";
import { driverApi } from "@/modules/driver/api";
import { useDriver } from "@/modules/driver/driver-context";
import { summarizeDocuments } from "@/modules/driver/verification";
import { VerificationLine, type Stop } from "@/modules/driver/components/verification-line";
import { ProfileStateGate } from "@/modules/driver/components/profile-state";
import { useResource } from "@/lib/hooks/use-resource";
import { formatDateTime } from "@/lib/format";
import type { ApiError } from "@/lib/api/errors";

export default function DriverDashboardPage() {
  const { profile, loading, isApproved } = useDriver();
  const documents = useResource((signal) => driverApi.getDocuments(signal), Boolean(profile));
  const location = useResource((signal) => driverApi.getLocation(signal), Boolean(profile));

  if (loading || !profile) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <ProfileStateGate onSetup={undefined} />
        {!loading && !profile && (
          <div className="mt-4">
            <LinkButton href="/driver/profile" variant="secondary">
              Go to profile setup
            </LinkButton>
          </div>
        )}
      </>
    );
  }

  const summary = documents.data ? summarizeDocuments(documents.data) : null;
  const vehicleStatus = profile.vehicle.verificationStatus;

  const allSubmitted = summary ? summary.every((item) => item.state !== "missing" && item.state !== "rejected") : false;
  const anyRejected = summary ? summary.some((item) => item.state === "rejected") : false;

  const stops: Stop[] = [
    { title: "Account created", detail: profile.email ?? "Your account is active.", state: "done" },
    {
      title: "Profile and vehicle",
      detail: `${profile.vehicle.plateNumber}, ${profile.vehicle.passengerSeats} passenger ${
        profile.vehicle.passengerSeats === 1 ? "seat" : "seats"
      }, photographs uploaded.`,
      state: "done",
    },
    {
      title: "Verification documents",
      detail: !summary
        ? "Loading document status."
        : anyRejected
          ? "A document was rejected. Upload a replacement."
          : allSubmitted
            ? "All three documents have been submitted."
            : `Submit your ${summary
                .filter((item) => item.state === "missing")
                .map((item) => DOCUMENT_LABELS[item.type].toLowerCase())
                .join(", ")}.`,
      state: !summary ? "current" : anyRejected ? "problem" : allSubmitted ? "done" : "current",
      action: summary && !allSubmitted ? { href: "/driver/documents", label: "Open documents" } : undefined,
    },
    {
      title: "Administrator review",
      detail:
        vehicleStatus === "approved"
          ? "An administrator approved your verification."
          : vehicleStatus === "rejected"
            ? profile.vehicle.verificationNotes
              ? `Rejected: ${profile.vehicle.verificationNotes}`
              : "Your verification was rejected."
            : allSubmitted
              ? "Waiting for an administrator to review your documents."
              : "Starts once all three documents are submitted.",
      state:
        vehicleStatus === "approved"
          ? "done"
          : vehicleStatus === "rejected"
            ? "problem"
            : allSubmitted
              ? "current"
              : "upcoming",
      action:
        vehicleStatus === "rejected" ? { href: "/driver/documents", label: "View feedback and resubmit" } : undefined,
    },
    {
      title: "Ready to drive",
      detail: isApproved
        ? "You can go online and publish journeys."
        : "Going online and publishing journeys unlock after approval.",
      state: isApproved ? "done" : "upcoming",
    },
  ];

  const locationError = location.error as ApiError | null;
  const locationUninitialised = locationError?.status === 404;

  return (
    <>
      <PageHeader title={`Welcome, ${profile.fullName.split(" ")[0]}`} description="Your verification progress and availability." />

      {vehicleStatus === "rejected" && (
        <Alert tone="error" title="Verification rejected" className="mb-5">
          {profile.vehicle.verificationNotes ?? "An administrator rejected your verification."} Fix the issue and
          resubmit the affected documents.
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Section title="Verification progress" description="You can go online once every stop is complete.">
          {documents.loading && !documents.data ? <LoadingBlock label="Checking documents" /> : <VerificationLine stops={stops} />}
          {documents.error && (
            <Alert tone="error" className="mt-4">
              Document status could not be loaded: {documents.error.message}
            </Alert>
          )}
        </Section>

        <div className="space-y-6">
          <Section title="Availability">
            {location.loading ? (
              <LoadingBlock label="Checking status" />
            ) : location.data ? (
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <StatusBadge status={location.data.availability} />
                  {location.data.availability === "online" && (
                    <span className="text-ink-soft">
                      Location {location.data.freshness === "fresh" ? "is current" : location.data.freshness === "stale" ? "is out of date" : "not shared"}
                    </span>
                  )}
                </div>
                {location.data.updatedAt && (
                  <p className="text-ink-soft">Last location update: {formatDateTime(location.data.updatedAt)}</p>
                )}
              </div>
            ) : locationUninitialised ? (
              <div className="flex items-center gap-2 text-sm">
                <StatusBadge status="offline" />
                <span className="text-ink-soft">You have not gone online yet.</span>
              </div>
            ) : (
              <p className="text-sm text-danger">{locationError?.message}</p>
            )}
            <Link href="/driver/availability" className="mt-4 inline-block text-sm font-semibold text-brand hover:underline">
              Manage availability
            </Link>
          </Section>

          <Section title="Journeys">
            <p className="text-sm text-ink-soft">
              {isApproved
                ? "Publish the trip you are about to make so passengers heading the same way can find it."
                : "Publishing opens after an administrator approves your verification."}
            </p>
            <div className="mt-4">
              <LinkButton href="/driver/journeys/new" variant={isApproved ? "primary" : "secondary"}>
                Create journey
              </LinkButton>
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}
