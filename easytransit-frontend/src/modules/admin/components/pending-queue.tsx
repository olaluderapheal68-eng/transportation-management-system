import Link from "next/link";
import { EmptyState } from "@/components/ui/page-header";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { DOCUMENT_LABELS } from "@/types/verification";
import type { PendingDriver, QueueDocumentState } from "../types";

const dotClass: Record<QueueDocumentState, string> = {
  missing: "bg-paper-400",
  pending: "bg-amber",
  approved: "bg-success",
  rejected: "bg-danger",
};

const stateLabel: Record<QueueDocumentState, string> = {
  missing: "not submitted",
  pending: "pending",
  approved: "approved",
  rejected: "rejected",
};

export function latestSubmission(driver: PendingDriver): string | null {
  const times = driver.documents
    .map((doc) => (doc.submittedAt ? Date.parse(doc.submittedAt) : NaN))
    .filter((time) => !Number.isNaN(time));
  return times.length ? new Date(Math.max(...times)).toISOString() : null;
}

export function PendingQueue({ drivers, emptyHint }: { drivers: PendingDriver[]; emptyHint?: string }) {
  if (drivers.length === 0) {
    return (
      <EmptyState
        title="No drivers are waiting for review"
        description={emptyHint ?? "New driver registrations that need verification will appear here."}
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead>
          <tr className="border-b border-paper-300 text-xs font-semibold text-ink-faint">
            <th scope="col" className="py-2.5 pr-4 font-semibold">Driver</th>
            <th scope="col" className="py-2.5 pr-4 font-semibold">Vehicle</th>
            <th scope="col" className="py-2.5 pr-4 font-semibold">Documents</th>
            <th scope="col" className="py-2.5 pr-4 font-semibold">Last submission</th>
            <th scope="col" className="py-2.5 text-right font-semibold">
              <span className="sr-only">Action</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-paper-300">
          {drivers.map((driver) => {
            const submitted = latestSubmission(driver);
            return (
              <tr key={driver.driverId} className="align-top">
                <td className="py-3 pr-4">
                  <p className="font-semibold text-night">{driver.fullName ?? "Name not provided"}</p>
                  <p className="text-xs text-ink-soft">{driver.phoneNumber ?? "No phone number"}</p>
                </td>
                <td className="py-3 pr-4">
                  <p>{driver.vehicle.plateNumber}</p>
                  <p className="text-xs text-ink-soft">
                    {driver.vehicle.passengerSeats} passenger {driver.vehicle.passengerSeats === 1 ? "seat" : "seats"}
                  </p>
                </td>
                <td className="py-3 pr-4">
                  <ul className="space-y-1">
                    {driver.documents.map((doc) => (
                      <li key={doc.documentType} className="flex items-center gap-2 text-xs">
                        <span className={cn("h-2 w-2 shrink-0 rounded-full", dotClass[doc.status])} aria-hidden="true" />
                        <span>
                          {DOCUMENT_LABELS[doc.documentType]}: {stateLabel[doc.status]}
                        </span>
                      </li>
                    ))}
                  </ul>
                </td>
                <td className="py-3 pr-4 text-xs text-ink-soft">
                  {submitted ? formatDateTime(submitted) : "No documents yet"}
                </td>
                <td className="py-3 text-right">
                  <Link
                    href={`/admin/drivers/${driver.driverId}`}
                    className="inline-block rounded border border-paper-400 bg-white px-3 py-1.5 text-sm font-semibold text-night hover:bg-paper-200"
                  >
                    Review
                    <span className="sr-only"> {driver.fullName ?? "driver"}</span>
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
