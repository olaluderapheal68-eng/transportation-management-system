"use client";

import { useEffect, useRef, useState } from "react";
import { Crosshair, MapPin } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button, LinkButton } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { DescriptionList, PageHeader, Section } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { useToast } from "@/components/ui/toast";
import { RouteMap } from "@/components/map/route-map";
import { getErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDateTime, formatDistance, formatDuration } from "@/lib/format";
import { hasErrors, validateSeats, type FieldErrors } from "@/lib/validation";
import { driverApi } from "@/modules/driver/api";
import { useDriver } from "@/modules/driver/driver-context";
import { ProfileStateGate } from "@/modules/driver/components/profile-state";
import type { PublishedJourney, RouteCalculation } from "@/modules/driver/types";

type LonLat = [number, number];
type Errors = FieldErrors<"originName" | "destinationName" | "points" | "seats" | "fare" | "departure">;

function formatPoint(point: LonLat | null): string {
  return point ? `${point[1].toFixed(5)}, ${point[0].toFixed(5)}` : "Not set";
}

export default function CreateJourneyPage() {
  const toast = useToast();
  const { profile, isApproved } = useDriver();

  const [originName, setOriginName] = useState("");
  const [destinationName, setDestinationName] = useState("");
  const [origin, setOrigin] = useState<LonLat | null>(null);
  const [destination, setDestination] = useState<LonLat | null>(null);
  const [pickMode, setPickMode] = useState<"origin" | "destination">("origin");

  const [route, setRoute] = useState<RouteCalculation | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  const [seats, setSeats] = useState("");
  const [fare, setFare] = useState("");
  const [departure, setDeparture] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState<PublishedJourney | null>(null);

  const calcAbort = useRef<AbortController | null>(null);

  // Any change to the points invalidates a previous calculation.
  useEffect(() => {
    calcAbort.current?.abort();
    setRoute(null);
    setRouteError(null);
  }, [origin, destination]);

  if (!profile) {
    return (
      <>
        <PageHeader title="Create journey" />
        <ProfileStateGate />
      </>
    );
  }

  if (!isApproved) {
    return (
      <>
        <PageHeader title="Create journey" />
        <Alert
          tone="warning"
          title="Verification required"
          action={<LinkButton href="/driver/documents" variant="secondary">Review documents</LinkButton>}
        >
          You can publish journeys after an administrator approves your vehicle. Current status:{" "}
          <StatusBadge status={profile.vehicle.verificationStatus} />
        </Alert>
      </>
    );
  }

  const maxSeats = profile.vehicle.passengerSeats;

  function handlePick(point: LonLat) {
    if (pickMode === "origin") {
      setOrigin(point);
      setPickMode("destination");
    } else {
      setDestination(point);
    }
    setErrors((current) => ({ ...current, points: undefined }));
  }

  function useMyLocation() {
    if (!("geolocation" in navigator)) {
      setRouteError("This browser does not support location access.");
      return;
    }
    setLocating(true);
    setRouteError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setOrigin([Number(position.coords.longitude.toFixed(6)), Number(position.coords.latitude.toFixed(6))]);
        setPickMode("destination");
        setLocating(false);
      },
      (error) => {
        setRouteError(
          error.code === error.PERMISSION_DENIED
            ? "Location permission was denied. Click the map to set your start point instead."
            : "Your device could not determine its location. Click the map to set your start point instead.",
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15_000 },
    );
  }

  async function calculateRoute() {
    setRouteError(null);

    if (!origin || !destination) {
      setRouteError("Set both a start point and a destination on the map first.");
      return;
    }
    if (origin[0] === destination[0] && origin[1] === destination[1]) {
      setRouteError("The start point and destination cannot be the same.");
      return;
    }

    const controller = new AbortController();
    calcAbort.current = controller;
    setCalculating(true);

    try {
      const result = await driverApi.calculateRoute(origin, destination, controller.signal);
      if (!controller.signal.aborted) setRoute(result);
    } catch (error) {
      if (!controller.signal.aborted) setRouteError(getErrorMessage(error, "The route could not be calculated."));
    } finally {
      if (!controller.signal.aborted) setCalculating(false);
    }
  }

  async function publish(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);

    const fareValue = Number(fare);
    const departureDate = departure ? new Date(departure) : null;

    const nextErrors: Errors = {
      originName: originName.trim() ? undefined : "Name your start point.",
      destinationName: destinationName.trim() ? undefined : "Name your destination.",
      points: origin && destination ? undefined : "Set the start point and destination on the map.",
      seats: validateSeats(seats, maxSeats),
      fare: !fare.trim() || !Number.isFinite(fareValue) || fareValue <= 0 ? "Enter a fare greater than zero." : undefined,
      departure:
        !departureDate || Number.isNaN(departureDate.getTime())
          ? "Choose the departure date and time."
          : departureDate.getTime() <= Date.now()
            ? "Departure must be in the future."
            : undefined,
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    if (!route) {
      setFormError("Calculate the route before publishing.");
      return;
    }

    setPublishing(true);

    try {
      const result = await driverApi.publishJourney({
        origin: origin as LonLat,
        destination: destination as LonLat,
        originName: originName.trim(),
        destinationName: destinationName.trim(),
        seatsOffered: Number(seats),
        fareAmount: fareValue,
        departureTime: (departureDate as Date).toISOString(),
      });
      toast.success(result.message);
      setPublished(result.data);
    } catch (error) {
      setFormError(getErrorMessage(error, "The journey could not be published."));
    } finally {
      setPublishing(false);
    }
  }

  function startAnother() {
    setPublished(null);
    setOrigin(null);
    setDestination(null);
    setOriginName("");
    setDestinationName("");
    setSeats("");
    setFare("");
    setDeparture("");
    setPickMode("origin");
    setErrors({});
  }

  if (published) {
    return (
      <>
        <PageHeader title="Journey published" />
        <Section title="Published journey">
          <DescriptionList
            items={[
              { label: "From", value: published.origin_name },
              { label: "To", value: published.destination_name },
              { label: "Departure", value: formatDateTime(published.departure_time) },
              { label: "Distance", value: formatDistance(published.distance_meters) },
              { label: "Estimated duration", value: formatDuration(published.duration_seconds) },
              { label: "Seats offered", value: published.seats_offered },
              { label: "Fare per seat", value: formatCurrency(Number(published.fare_amount), published.currency) },
              { label: "Status", value: <StatusBadge status={published.status} /> },
            ]}
          />
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={startAnother}>Create another journey</Button>
            <LinkButton href="/driver" variant="secondary">
              Back to dashboard
            </LinkButton>
          </div>
        </Section>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Create journey"
        description="Mark where you are starting and where you are going, calculate the route, then publish it with your seats, fare and departure time."
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <form onSubmit={publish} noValidate className="space-y-6">
          {formError && <Alert tone="error">{formError}</Alert>}

          <Section title="Route points">
            <div className="space-y-4">
              <TextField
                label="Start point name"
                placeholder="For example, Ikeja bus stop"
                value={originName}
                onChange={(event) => setOriginName(event.target.value)}
                error={errors.originName}
              />
              <TextField
                label="Destination name"
                placeholder="For example, Lekki Phase 1"
                value={destinationName}
                onChange={(event) => setDestinationName(event.target.value)}
                error={errors.destinationName}
              />

              <div>
                <p className="mb-2 text-sm font-semibold text-night">Place points on the map</p>
                <div className="flex flex-wrap gap-2">
                  {(["origin", "destination"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPickMode(mode)}
                      aria-pressed={pickMode === mode}
                      className={cn(
                        "inline-flex items-center gap-2 rounded border px-3 py-2 text-sm font-semibold",
                        pickMode === mode
                          ? "border-brand bg-brand-50 text-brand-700"
                          : "border-paper-400 bg-white text-night hover:bg-paper-200",
                      )}
                    >
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                      {mode === "origin" ? "Set start (A)" : "Set destination (B)"}
                    </button>
                  ))}
                  <Button variant="secondary" onClick={useMyLocation} loading={locating}>
                    <Crosshair className="h-4 w-4" aria-hidden="true" />
                    Use my location as start
                  </Button>
                </div>
                <dl className="mt-3 grid gap-1 text-xs text-ink-soft sm:grid-cols-2">
                  <div>
                    <dt className="inline font-semibold text-night">A: </dt>
                    <dd className="inline">{formatPoint(origin)}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-night">B: </dt>
                    <dd className="inline">{formatPoint(destination)}</dd>
                  </div>
                </dl>
                {errors.points && (
                  <p role="alert" className="mt-2 text-xs font-medium text-danger">
                    {errors.points}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button variant="secondary" onClick={calculateRoute} loading={calculating} disabled={!origin || !destination}>
                  Calculate route
                </Button>
                {route && (
                  <p className="text-sm font-semibold text-brand-700">
                    {formatDistance(route.distanceMeters)}, about {formatDuration(route.durationSeconds)}
                  </p>
                )}
              </div>
              {routeError && <Alert tone="error">{routeError}</Alert>}
            </div>
          </Section>

          <Section title="Trip details">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Departure date and time"
                type="datetime-local"
                value={departure}
                onChange={(event) => setDeparture(event.target.value)}
                error={errors.departure}
              />
              <TextField
                label="Seats offered"
                type="number"
                min={1}
                max={maxSeats}
                step={1}
                inputMode="numeric"
                hint={`Your vehicle has ${maxSeats} passenger ${maxSeats === 1 ? "seat" : "seats"}.`}
                value={seats}
                onChange={(event) => setSeats(event.target.value)}
                error={errors.seats}
              />
              <TextField
                label="Fare per seat (NGN)"
                type="number"
                min={0}
                step="any"
                inputMode="decimal"
                value={fare}
                onChange={(event) => setFare(event.target.value)}
                error={errors.fare}
              />
            </div>
          </Section>

          <div className="flex flex-wrap items-center justify-end gap-3">
            {!route && <p className="text-xs text-ink-soft">Calculate the route to enable publishing.</p>}
            <Button type="submit" loading={publishing} disabled={!route}>
              Publish journey
            </Button>
          </div>
        </form>

        <div className="xl:sticky xl:top-6 xl:self-start">
          <div className="overflow-hidden rounded-md border border-paper-300 bg-white">
            <RouteMap
              origin={origin}
              destination={destination}
              routeCoordinates={route?.geometry.coordinates ?? null}
              onPick={handlePick}
              className="h-[26rem] w-full xl:h-[34rem]"
            />
          </div>
          <p className="mt-2 text-xs text-ink-soft">
            Click the map to place {pickMode === "origin" ? "your start point (A)" : "your destination (B)"}. The route
            line comes from the EasyTransit backend routing service.
          </p>
        </div>
      </div>
    </>
  );
}
