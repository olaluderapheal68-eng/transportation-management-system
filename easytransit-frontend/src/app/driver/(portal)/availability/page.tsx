"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button, LinkButton } from "@/components/ui/button";
import { DescriptionList, PageHeader, Section } from "@/components/ui/page-header";
import { LoadingBlock } from "@/components/ui/spinner";
import { StatusBadge } from "@/components/ui/status-badge";
import { useToast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/api";
import { ApiError } from "@/lib/api/errors";
import { formatDateTime } from "@/lib/format";
import { useResource } from "@/lib/hooks/use-resource";
import { driverApi } from "@/modules/driver/api";
import { useDriver } from "@/modules/driver/driver-context";
import { ProfileStateGate } from "@/modules/driver/components/profile-state";

const AUTO_UPDATE_MS = 30_000;

function getBrowserPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("This browser does not support location access."));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, (error) => {
      reject(
        new Error(
          error.code === error.PERMISSION_DENIED
            ? "Location permission was denied. Allow location access for this site in your browser settings."
            : "Your device could not determine its location. Try again.",
        ),
      );
    }, { enableHighAccuracy: true, timeout: 15_000, maximumAge: 10_000 });
  });
}

export default function DriverAvailabilityPage() {
  const toast = useToast();
  const { profile, isApproved } = useDriver();
  const location = useResource((signal) => driverApi.getLocation(signal), Boolean(profile));

  const [switching, setSwitching] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [auto, setAuto] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const reloadRef = useRef(location.reload);

  useEffect(() => {
    reloadRef.current = location.reload;
  });

  const locationError = location.error;
  const uninitialised = locationError instanceof ApiError && locationError.status === 404;
  const availability = location.data?.availability ?? "offline";
  const online = availability === "online";

  const shareLocation = useCallback(
    async (silent: boolean) => {
      setActionError(null);
      if (!silent) setSharing(true);

      try {
        const position = await getBrowserPosition();
        await driverApi.updateLocation(position.coords.latitude, position.coords.longitude);
        if (!silent) toast.success("Location updated.");
        reloadRef.current();
      } catch (error) {
        setActionError(getErrorMessage(error, "Your location could not be updated."));
        if (silent) setAuto(false);
      } finally {
        if (!silent) setSharing(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    if (!auto || !online) return undefined;
    const timer = setInterval(() => void shareLocation(true), AUTO_UPDATE_MS);
    return () => clearInterval(timer);
  }, [auto, online, shareLocation]);

  async function changeAvailability(status: "online" | "offline") {
    setActionError(null);
    setSwitching(true);

    try {
      const result = await driverApi.setAvailability(status);
      toast.success(result.message);
      if (status === "offline") setAuto(false);
      location.reload();
    } catch (error) {
      setActionError(getErrorMessage(error, "Your availability could not be changed."));
    } finally {
      setSwitching(false);
    }
  }

  if (!profile) {
    return (
      <>
        <PageHeader title="Availability" />
        <ProfileStateGate />
        <div className="mt-4">
          <LinkButton href="/driver/profile" variant="secondary">
            Go to profile
          </LinkButton>
        </div>
      </>
    );
  }

  const data = location.data;

  return (
    <>
      <PageHeader
        title="Availability"
        description="Go online when you are ready to take passengers. Your location is only stored while you are online."
      />

      {!isApproved && (
        <Alert tone="warning" title="Verification required" className="mb-5">
          Your vehicle must be approved by an administrator before you can go online. Current status:{" "}
          <strong>{profile.vehicle.verificationStatus}</strong>.{" "}
          <a href="/driver/documents" className="font-semibold underline">
            Review your documents
          </a>
          .
        </Alert>
      )}

      {actionError && (
        <Alert tone="error" className="mb-5">
          {actionError}
        </Alert>
      )}

      {location.loading && !data && !uninitialised ? (
        <LoadingBlock label="Loading availability" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Section title="Status">
            {locationError && !uninitialised && (
              <Alert tone="error" className="mb-4">
                {locationError.message}
              </Alert>
            )}

            <div className="mb-5 flex items-center gap-3">
              <StatusBadge status={availability} />
              <span className="text-sm text-ink-soft">
                {online ? "Passengers can see you." : "You are not visible to passengers."}
              </span>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button onClick={() => changeAvailability("online")} disabled={!isApproved || online} loading={switching}>
                Go online
              </Button>
              <Button variant="secondary" onClick={() => changeAvailability("offline")} disabled={!online && !data} loading={switching}>
                Go offline
              </Button>
            </div>
            {!isApproved && (
              <p className="mt-3 text-xs text-ink-soft">Going online is disabled until you are approved.</p>
            )}
          </Section>

          <Section title="Location" description="Shared with the backend while you are online.">
            {data && data.latitude !== null && data.longitude !== null ? (
              <DescriptionList
                items={[
                  { label: "Latitude", value: data.latitude.toFixed(6) },
                  { label: "Longitude", value: data.longitude.toFixed(6) },
                  { label: "Last update", value: formatDateTime(data.updatedAt) },
                  {
                    label: "Freshness",
                    value:
                      data.freshness === "fresh"
                        ? "Current"
                        : `Out of date (older than ${data.staleAfterSeconds} seconds)`,
                  },
                ]}
              />
            ) : (
              <p className="text-sm text-ink-soft">No location has been shared yet.</p>
            )}

            <div className="mt-5 space-y-3">
              <Button variant="secondary" onClick={() => shareLocation(false)} loading={sharing} disabled={!online}>
                Update my location now
              </Button>

              <label className="flex items-start gap-2.5 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={auto}
                  disabled={!online}
                  onChange={(event) => {
                    setAuto(event.target.checked);
                    if (event.target.checked) void shareLocation(true);
                  }}
                  className="mt-1 h-4 w-4 accent-brand"
                />
                <span>
                  Update automatically every 30 seconds
                  <span className="block text-xs text-ink-soft">Works only while this page stays open.</span>
                </span>
              </label>
              {!online && <p className="text-xs text-ink-soft">Go online to share your location.</p>}
            </div>
          </Section>
        </div>
      )}
    </>
  );
}
