"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  readSession,
  removeSession,
  writeSession,
  SESSION_CHANGED_EVENT,
  type StoredSession,
} from "@/lib/session";
import { setUnauthorizedHandler } from "@/lib/api";
import { SESSION_STORAGE_KEY } from "@/config/env";
import { authApi, type Credentials } from "./api";
import type { LoginResponse, Role } from "@/types/api";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  status: AuthStatus;
  session: StoredSession | null;
  loginDriver: (credentials: Credentials) => Promise<StoredSession>;
  loginAdmin: (credentials: Credentials) => Promise<StoredSession>;
  /** Clears the local session. Admin sessions are also revoked on the backend. */
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function toSession(response: LoginResponse, expectedRole: Role): StoredSession {
  if (response.user.role !== expectedRole) {
    throw new Error(`This account is not registered as ${expectedRole === "admin" ? "an admin" : "a driver"}.`);
  }

  return {
    accessToken: response.session.access_token,
    expiresAt: Date.now() + response.session.expires_in * 1000,
    user: {
      id: response.user.id,
      email: response.user.email,
      role: response.user.role,
    },
  };
}

export function loginPathForRole(role: string | undefined): string {
  return role === "admin" ? "/admin/login" : "/driver/login";
}

export function homePathForRole(role: string | undefined): string {
  if (role === "admin") return "/admin";
  if (role === "driver") return "/driver";
  return "/";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [session, setSession] = useState<StoredSession | null>(null);

  const sync = useCallback(() => {
    const current = readSession();
    setSession(current);
    setStatus(current ? "authenticated" : "unauthenticated");
  }, []);

  useEffect(() => {
    sync();

    const onStorage = (event: StorageEvent) => {
      if (event.key === SESSION_STORAGE_KEY || event.key === null) sync();
    };

    window.addEventListener(SESSION_CHANGED_EVENT, sync);
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener(SESSION_CHANGED_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, [sync]);

  // Sign the person out when the access token expires.
  useEffect(() => {
    if (!session) return undefined;

    const remaining = session.expiresAt - Date.now();
    const timer = setTimeout(() => {
      const role = session.user.role;
      removeSession();
      router.replace(`${loginPathForRole(role)}?expired=1`);
    }, Math.max(remaining, 0));

    return () => clearTimeout(timer);
  }, [session, router]);

  // Any 401 from a protected request means the token is no longer valid.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      const role = readSession()?.user.role;
      removeSession();
      router.replace(`${loginPathForRole(role)}?expired=1`);
    });

    return () => setUnauthorizedHandler(null);
  }, [router]);

  const loginDriver = useCallback(async (credentials: Credentials) => {
    const response = await authApi.loginDriver(credentials);
    const next = toSession(response, "driver");
    writeSession(next);
    return next;
  }, []);

  const loginAdmin = useCallback(async (credentials: Credentials) => {
    const response = await authApi.loginAdmin(credentials);
    const next = toSession(response, "admin");
    writeSession(next);
    return next;
  }, []);

  const logout = useCallback(async () => {
    const role = readSession()?.user.role;

    if (role === "admin") {
      try {
        await authApi.logoutAdmin();
      } catch {
        // The local session is cleared regardless of the backend result.
      }
    }

    removeSession();
    router.replace(loginPathForRole(role));
  }, [router]);

  const value = useMemo<AuthContextValue>(
    () => ({ status, session, loginDriver, loginAdmin, logout }),
    [status, session, loginDriver, loginAdmin, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
