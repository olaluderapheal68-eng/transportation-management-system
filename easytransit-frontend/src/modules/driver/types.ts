import type { DocumentRecord, VerificationStatus } from "@/types/verification";

export interface DriverVehicle {
  id: string;
  plateNumber: string;
  passengerSeats: number;
  plateImageUrl: string;
  carImageUrl: string;
  verificationStatus: VerificationStatus;
  verificationNotes: string | null;
}

export interface DriverProfile {
  id: string;
  fullName: string;
  email: string | null;
  phoneNumber: string;
  role?: string;
  vehicle: DriverVehicle;
}

export type Availability = "online" | "offline" | "busy";

export interface DriverLocation {
  latitude: number | null;
  longitude: number | null;
  availability: Availability;
  updatedAt: string | null;
  freshness: "fresh" | "stale" | "unavailable";
  ageSeconds: number | null;
  staleAfterSeconds: number;
}

/** GeoJSON LineString with [longitude, latitude] positions. */
export interface RouteGeometry {
  type: "LineString";
  coordinates: Array<[number, number]>;
}

export interface RouteCalculation {
  distanceMeters: number;
  distanceKm: number;
  durationSeconds: number;
  durationMinutes: number;
  geometry: RouteGeometry;
}

export interface PublishedJourney {
  id: string;
  driver_id: string;
  origin_name: string;
  destination_name: string;
  distance_meters: number;
  duration_seconds: number;
  seats_offered: number;
  seats_available: number;
  fare_amount: number | string;
  currency: string;
  departure_time: string;
  status: string;
  created_at: string;
}

export interface PublishJourneyPayload {
  origin: [number, number];
  destination: [number, number];
  originName: string;
  destinationName: string;
  seatsOffered: number;
  fareAmount: number;
  departureTime: string;
}

export type { DocumentRecord };
