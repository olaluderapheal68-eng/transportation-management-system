"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { PageHeader, Section } from "@/components/ui/page-header";
import { LoadingBlock } from "@/components/ui/spinner";
import { useResource } from "@/lib/hooks/use-resource";
import { adminApi } from "@/modules/admin/api";
import { PendingQueue } from "@/modules/admin/components/pending-queue";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function AdminDriversPage() {
  const router = useRouter();
  const { data, error, loading, reload } = useResource((signal) => adminApi.getPendingDrivers(signal));
  const [query, setQuery] = useState("");
  const [driverId, setDriverId] = useState("");
  const [idError, setIdError] = useState<string | undefined>();

  const filtered = useMemo(() => {
    const drivers = data?.drivers ?? [];
    const term = query.trim().toLowerCase();
    if (!term) return drivers;
    return drivers.filter((driver) =>
      [driver.fullName, driver.phoneNumber, driver.vehicle.plateNumber]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term)),
    );
  }, [data, query]);

  function openById(event: React.FormEvent) {
    event.preventDefault();
    const value = driverId.trim();
    if (!UUID.test(value)) {
      setIdError("Enter a valid driver ID (UUID).");
      return;
    }
    router.push(`/admin/drivers/${value}`);
  }

  return (
    <>
      <PageHeader
        title="Driver verification"
        description="Drivers whose vehicle verification is pending. Open a driver to review documents and make the final decision."
        actions={
          <Button variant="secondary" onClick={reload} loading={loading && Boolean(data)}>
            Refresh
          </Button>
        }
      />

      <div className="space-y-6">
        <Section title={`Pending queue${data ? ` (${data.totalDrivers})` : ""}`}>
          {loading && !data && <LoadingBlock label="Loading the verification queue" />}
          {error && (
            <Alert
              tone="error"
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
            <div className="space-y-4">
              <div className="relative max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Filter by name, phone or plate"
                  aria-label="Filter the pending queue by name, phone or plate number"
                  className="w-full rounded border border-paper-400 bg-white py-2.5 pl-9 pr-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
                />
              </div>
              <PendingQueue
                drivers={filtered}
                emptyHint={query ? "No pending driver matches that filter." : undefined}
              />
            </div>
          )}
        </Section>

        <Section
          title="Open a driver by ID"
          description="The backend lists only pending drivers. Use this to open any other driver, for example one you already approved."
        >
          <form onSubmit={openById} noValidate className="flex max-w-xl flex-wrap items-end gap-3">
            <div className="min-w-[16rem] flex-1">
              <TextField
                label="Driver ID"
                placeholder="00000000-0000-0000-0000-000000000000"
                value={driverId}
                onChange={(event) => setDriverId(event.target.value)}
                error={idError}
              />
            </div>
            <Button type="submit">Open driver</Button>
          </form>
        </Section>
      </div>
    </>
  );
}
