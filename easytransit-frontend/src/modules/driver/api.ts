import { apiRequest } from "@/lib/api";
import type { MessageResponse } from "@/types/api";
import type { DocumentRecord } from "@/types/verification";
import type {
  DriverLocation,
  DriverProfile,
  PublishedJourney,
  PublishJourneyPayload,
  RouteCalculation,
  Availability,
} from "./types";

export const driverApi = {
  getProfile: (signal?: AbortSignal) =>
    apiRequest<{ success: true; driver: DriverProfile }>("/driver/me", { signal }).then((r) => r.driver),

  createProfile: (formData: FormData) =>
    apiRequest<MessageResponse>("/driver/profile", { method: "POST", formData, timeoutMs: 120_000 }),

  updateProfile: (formData: FormData) =>
    apiRequest<MessageResponse>("/driver/profile", { method: "PUT", formData, timeoutMs: 120_000 }),

  getDocuments: (signal?: AbortSignal) =>
    apiRequest<{ success: true; totalDocuments: number; documents: DocumentRecord[] }>("/driver/documents", {
      signal,
    }).then((r) => r.documents),

  submitDocuments: (formData: FormData) =>
    apiRequest<MessageResponse>("/driver/documents", { method: "POST", formData, timeoutMs: 180_000 }),

  setAvailability: (status: Exclude<Availability, "busy">) =>
    apiRequest<{ success: true; message: string; availability: Availability }>("/driver/availability", {
      method: "PATCH",
      body: { status },
    }),

  updateLocation: (latitude: number, longitude: number) =>
    apiRequest<{ success: true; message: string }>("/driver/location", {
      method: "PATCH",
      body: { latitude, longitude },
    }),

  getLocation: (signal?: AbortSignal) =>
    apiRequest<{ success: true; location: DriverLocation }>("/driver/location", { signal }).then((r) => r.location),

  calculateRoute: (origin: [number, number], destination: [number, number], signal?: AbortSignal) =>
    apiRequest<{ success: true; data: RouteCalculation }>("/journey/route", {
      method: "POST",
      body: { origin, destination },
      signal,
    }).then((r) => r.data),

  publishJourney: (payload: PublishJourneyPayload) =>
    apiRequest<{ success: true; message: string; data: PublishedJourney }>("/journey/routes", {
      method: "POST",
      body: payload,
    }),
};
