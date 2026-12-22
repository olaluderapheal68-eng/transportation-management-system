import { API_URL, REQUEST_TIMEOUT_MS } from "@/config/env";
import { getAccessToken } from "@/lib/session";
import { ApiError, GENERIC_SERVER_MESSAGE } from "./errors";

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;

/** Registered once by the AuthProvider so an expired token signs the user out. */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** JSON body. Mutually exclusive with formData. */
  body?: unknown;
  /** Multipart body. The browser sets the Content-Type boundary itself. */
  formData?: FormData;
  /** Send the stored Bearer token. Defaults to true. */
  auth?: boolean;
  signal?: AbortSignal;
  timeoutMs?: number;
}

interface ErrorBody {
  success?: boolean;
  message?: string;
}

function buildUrl(path: string): string {
  return `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Single entry point for all backend calls. Every response from the backend is
 * an object with `success` and (for errors) `message`; the rest of the payload
 * is returned to the caller unchanged.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, formData, auth = true, signal, timeoutMs = REQUEST_TIMEOUT_MS } = options;

  const headers: Record<string, string> = { Accept: "application/json" };

  if (auth) {
    const token = getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let requestBody: BodyInit | undefined;

  if (formData) {
    requestBody = formData;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    requestBody = JSON.stringify(body);
  }

  const controller = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => controller.abort();
  signal?.addEventListener("abort", onExternalAbort);

  let response: Response;

  try {
    response = await fetch(buildUrl(path), {
      method,
      headers,
      body: requestBody,
      signal: controller.signal,
      cache: "no-store",
    });
  } catch (error) {
    if (timedOut) {
      throw new ApiError(
        "The server took too long to respond. If the backend is hosted on Render it may be waking up, so try again in a minute.",
        0,
        { isTimeout: true },
      );
    }

    if (signal?.aborted) {
      throw error;
    }

    throw new ApiError(
      `Cannot reach the EasyTransit backend at ${API_URL}. Check that it is running and that NEXT_PUBLIC_API_URL is correct.`,
      0,
      { isNetworkError: true },
    );
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onExternalAbort);
  }

  const text = await response.text();
  let payload: unknown = null;

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  const data = (payload ?? {}) as ErrorBody;

  if (!response.ok || data.success === false) {
    if (response.status === 401 && auth) {
      unauthorizedHandler?.();
    }

    const message =
      data.message ||
      (response.status >= 500 ? GENERIC_SERVER_MESSAGE : `Request failed with status ${response.status}.`);

    throw new ApiError(message, response.status);
  }

  return payload as T;
}
