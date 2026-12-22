/** Shared shapes for responses returned by the EasyTransit backend. */

export type Role = "admin" | "driver" | "passenger";

export interface ApiSuccess {
  success: true;
  message?: string;
}

export interface SessionUser {
  id: string;
  email: string;
  role: Role | string;
}

export interface LoginResponse extends ApiSuccess {
  user: SessionUser;
  session: {
    access_token: string;
    refresh_token: string;
    expires_in: number;
  };
}

export interface MessageResponse extends ApiSuccess {
  message: string;
}

export interface RegisterDriverResponse extends ApiSuccess {
  user: {
    id: string;
    email: string;
    fullName?: string;
    role?: string;
  };
}
