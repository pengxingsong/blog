import { ApiError, apiGet, apiPost } from "@/lib/api";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: string;
};

export { apiPost };

export async function login(
  email: string,
  password: string,
): Promise<AuthUser> {
  const data = await apiPost<{ user: AuthUser }>("/api/auth/login", {
    email,
    password,
  });
  return data.user;
}

export async function logout(): Promise<void> {
  await apiPost<{ ok: boolean }>("/api/auth/logout");
}

export async function getMe(): Promise<AuthUser> {
  return apiGet<AuthUser>("/api/auth/me");
}

export function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}
