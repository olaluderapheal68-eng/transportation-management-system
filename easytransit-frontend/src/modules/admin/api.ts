import { apiRequest } from "@/lib/api";
import type {
  AdminProfile,
  DriverVerificationDetails,
  PendingDriversResponse,
  ReviewPayload,
} from "./types";

const enc = encodeURIComponent;

export const adminApi = {
  getProfile: (signal?: AbortSignal) =>
    apiRequest<{ success: true; admin: AdminProfile }>("/admin/profile", { signal }).then((r) => r.admin),

  getPendingDrivers: (signal?: AbortSignal) =>
    apiRequest<PendingDriversResponse>("/admin/drivers/pending", { signal }),

  getDriverDetails: (driverId: string, signal?: AbortSignal) =>
    apiRequest<{ success: true } & DriverVerificationDetails>(`/admin/drivers/${enc(driverId)}`, { signal }),

  reviewDocument: (driverId: string, documentId: string, payload: ReviewPayload) =>
    apiRequest<{ success: true; message: string }>(
      `/admin/drivers/${enc(driverId)}/documents/${enc(documentId)}/review`,
      { method: "PATCH", body: payload },
    ),

  reviewVerification: (driverId: string, payload: ReviewPayload) =>
    apiRequest<{ success: true; message: string; verificationStatus: string }>(
      `/admin/drivers/${enc(driverId)}/verification`,
      { method: "PATCH", body: payload },
    ),
};
