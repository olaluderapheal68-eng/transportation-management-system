import { SESSION_STORAGE_KEY } from "@/config/env";
import type { Role } from "@/types/api";

/**
 * The backend exposes no token-refresh endpoint, so only the access token is
 * kept. When it expires the person signs in again.
 */
export interface StoredSession {
  accessToken: string;
  expiresAt: number;
  user: {
    id: string;
    email: string;
    role: Role | string;
  };
}

export const SESSION_CHANGED_EVENT = "easytransit:session-changed";

export function readSession(): StoredSession | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as StoredSession;

    if (
      !parsed ||
      typeof parsed.accessToken !== "string" ||
      typeof parsed.expiresAt !== "number" ||
      !parsed.user
    ) {
      return null;
    }

    if (parsed.expiresAt <= Date.now()) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function writeSession(session: StoredSession): void {
  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event(SESSION_CHANGED_EVENT));
}

export function removeSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_STORAGE_KEY);
  window.dispatchEvent(new Event(SESSION_CHANGED_EVENT));
}

export function getAccessToken(): string | null {
  return readSession()?.accessToken ?? null;
}
