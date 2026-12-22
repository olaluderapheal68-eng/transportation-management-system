/**
 * Environment configuration.
 *
 * NEXT_PUBLIC_API_URL must be read as a static property access so Next.js can
 * inline it at build time. It may be given with or without the trailing /api
 * segment; the backend mounts every route under /api.
 */
export function normalizeApiUrl(value: string | undefined): string {
  const fallback = "http://localhost:5000/api";
  const trimmed = (value ?? "").trim().replace(/\/+$/, "");

  if (!trimmed) return fallback;

  return /\/api$/i.test(trimmed) ? trimmed : `${trimmed}/api`;
}

export const API_URL = normalizeApiUrl(process.env.NEXT_PUBLIC_API_URL);

export const SESSION_STORAGE_KEY = "easytransit.session.v1";

/** Render free-tier services can take close to a minute to wake up. */
export const REQUEST_TIMEOUT_MS = 60_000;
