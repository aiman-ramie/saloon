import { createApi, requestWrite } from "../apiClient";
import type { ApiResponse } from "../apiClient";

export interface Credentials {
  username: string;
  password: string;
  remember?: string;
}

export interface Session {
  id: number;
  name: string;
  username: string;
  email: string;
  role: string;
  salon_id: number | null;
  branch_id: number | null;
  salon_brand: {
    name: string;
    phone: string | null;
    address: string | null;
    city: string | null;
    country: string | null;
    logo_path: string | null;
  } | null;
}

const authApi = createApi("/api/v1/auth", false);

export function signIn(credentials: Credentials): Promise<Session> {
  return requestWrite(authApi, "post", "/login", credentials);
}

export async function getSession(signal: AbortSignal): Promise<Session> {
  const { data } = await authApi.get<ApiResponse<Session>>("/me", { signal });
  return data.data;
}

export function signOut(): Promise<null> {
  return requestWrite(authApi, "post", "/logout", null);
}
