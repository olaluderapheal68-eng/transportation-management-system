export type VerificationStatus = "pending" | "approved" | "rejected";

export const DOCUMENT_TYPES = [
  "drivers_license",
  "identity_document",
  "vehicle_document",
] as const;

export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export const DOCUMENT_LABELS: Record<DocumentType, string> = {
  drivers_license: "Driver's licence",
  identity_document: "Identity document",
  vehicle_document: "Vehicle papers",
};

/** Multipart field names expected by POST /api/driver/documents. */
export const DOCUMENT_FIELDS: Record<DocumentType, string> = {
  drivers_license: "driversLicense",
  identity_document: "identityDocument",
  vehicle_document: "vehicleDocument",
};

export interface DocumentRecord {
  id: string;
  documentType: DocumentType;
  verificationStatus: VerificationStatus;
  reviewNotes: string | null;
  submittedAt: string;
  reviewedAt: string | null;
  documentUrl: string;
}

/** Latest document per type, in submittedAt-descending input order. */
export function latestDocumentsByType<T extends { documentType: DocumentType; submittedAt: string }>(
  documents: T[],
): Partial<Record<DocumentType, T>> {
  const sorted = [...documents].sort(
    (a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt),
  );
  const latest: Partial<Record<DocumentType, T>> = {};

  for (const document of sorted) {
    if (!latest[document.documentType]) {
      latest[document.documentType] = document;
    }
  }

  return latest;
}
