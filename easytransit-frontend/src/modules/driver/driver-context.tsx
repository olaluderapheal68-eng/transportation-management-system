"use client";

import { createContext, useContext, useMemo } from "react";
import { driverApi } from "./api";
import { useResource } from "@/lib/hooks/use-resource";
import type { ApiError } from "@/lib/api/errors";
import type { DriverProfile } from "./types";

interface DriverContextValue {
  profile: DriverProfile | null;
  loading: boolean;
  error: ApiError | Error | null;
  /**
   * GET /api/driver/me throws a plain Error when no profile exists, and the
   * backend turns that into a generic 500. A generic 500 therefore means
   * "profile missing" or "server fault"; the two cannot be told apart.
   */
  profileMissingSuspected: boolean;
  reload: () => void;
  /** Vehicle approved by an administrator: required to go online or publish. */
  isApproved: boolean;
}

const DriverContext = createContext<DriverContextValue | null>(null);

export function DriverProvider({ children }: { children: React.ReactNode }) {
  const { data, error, loading, reload } = useResource((signal) => driverApi.getProfile(signal));

  const value = useMemo<DriverContextValue>(() => {
    const generic = Boolean(error && "isGenericServerError" in error && error.isGenericServerError);

    return {
      profile: data,
      loading,
      error,
      profileMissingSuspected: generic,
      reload,
      isApproved: data?.vehicle.verificationStatus === "approved",
    };
  }, [data, error, loading, reload]);

  return <DriverContext.Provider value={value}>{children}</DriverContext.Provider>;
}

export function useDriver(): DriverContextValue {
  const context = useContext(DriverContext);
  if (!context) throw new Error("useDriver must be used inside DriverProvider");
  return context;
}
