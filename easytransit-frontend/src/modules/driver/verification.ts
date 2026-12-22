import {
  DOCUMENT_TYPES,
  latestDocumentsByType,
  type DocumentRecord,
  type DocumentType,
  type VerificationStatus,
} from "@/types/verification";

export type DocumentState = "missing" | VerificationStatus;

export interface DocumentSummary {
  type: DocumentType;
  state: DocumentState;
  record: DocumentRecord | null;
}

export function summarizeDocuments(documents: DocumentRecord[]): DocumentSummary[] {
  const latest = latestDocumentsByType(documents);

  return DOCUMENT_TYPES.map((type) => {
    const record = latest[type] ?? null;
    return { type, state: record ? record.verificationStatus : "missing", record };
  });
}

/** Documents the backend will accept for upload: never submitted, or rejected. */
export function uploadableTypes(summary: DocumentSummary[]): DocumentType[] {
  return summary.filter((item) => item.state === "missing" || item.state === "rejected").map((item) => item.type);
}
