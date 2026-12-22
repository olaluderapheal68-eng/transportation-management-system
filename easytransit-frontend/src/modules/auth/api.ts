import { apiRequest } from "@/lib/api";
import type { LoginResponse, MessageResponse, RegisterDriverResponse } from "@/types/api";

export interface Credentials {
  email: string;
  password: string;
}

export const authApi = {
  registerDriver: (payload: { fullName: string; email: string; password: string }) =>
    apiRequest<RegisterDriverResponse>("/auth/driver/register", { method: "POST", body: payload, auth: false }),

  loginDriver: (payload: Credentials) =>
    apiRequest<LoginResponse>("/auth/driver/login", { method: "POST", body: payload, auth: false }),

  forgotDriverPassword: (email: string) =>
    apiRequest<MessageResponse>("/auth/driver/forgot-password", { method: "POST", body: { email }, auth: false }),

  resetDriverPassword: (payload: { accessToken: string; newPassword: string }) =>
    apiRequest<MessageResponse>("/auth/driver/reset-password", { method: "POST", body: payload, auth: false }),

  loginAdmin: (payload: Credentials) =>
    apiRequest<LoginResponse>("/auth/admin/login", { method: "POST", body: payload, auth: false }),

  forgotAdminPassword: (email: string) =>
    apiRequest<MessageResponse>("/auth/admin/forgot-password", { method: "POST", body: { email }, auth: false }),

  resetAdminPassword: (payload: { accessToken: string; newPassword: string }) =>
    apiRequest<MessageResponse>("/auth/admin/reset-password", { method: "POST", body: payload, auth: false }),

  logoutAdmin: () => apiRequest<MessageResponse>("/auth/admin/logout", { method: "POST" }),
};
