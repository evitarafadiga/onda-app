import { api } from "./client";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export const loginApi = (email: string, password: string) =>
  api
    .post<AuthResponse>("/auth/login", { email, password })
    .then((r) => r.data);

export const registerApi = (
  email: string,
  password: string,
  name?: string
) =>
  api
    .post<AuthResponse>("/auth/register", { email, password, name })
    .then((r) => r.data);

export const getMeApi = () =>
  api.get<AuthUser>("/auth/me").then((r) => r.data);
