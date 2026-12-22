import type { DocumentRecord, DocumentType, VerificationStatus } from "@/types/verification";

export type QueueDocumentState = "missing" | VerificationStatus;

export interface PendingDriver {
  driverId: string;
  fullName: string | null;
  phoneNumber: string | null;
  vehicle: {
    id: string;
    plateNumber: string;
    passengerSeats: number;
    verificationStatus: VerificationStatus;
    verificationNotes: string | null;
    createdAt: string;
  };
  documents: Array<{
    documentType: DocumentType;
    status: QueueDocumentState;
    documentId: string | null;
    submittedAt: string | null;
  }>;
}

export interface PendingDriversResponse {
  success: true;
  totalDrivers: number;
  drivers: PendingDriver[];
}

export interface DriverVerificationDetails {
  driver: {
    id: string;
    fullName: string;
    email: string | null;
    phoneNumber: string;
  };
  vehicle: {
    id: string;
    plateNumber: string;
    passengerSeats: number;
    verificationStatus: VerificationStatus;
    verificationNotes: string | null;
    plateImageUrl: string;
    carImageUrl: string;
  };
  documents: DocumentRecord[];
}

export interface AdminProfile {
  id: string;
  email: string;
  role: string;
}

export interface ReviewPayload {
  status: "approved" | "rejected";
  /** Required by the backend when status is "rejected". */
  reviewNotes?: string;
}
