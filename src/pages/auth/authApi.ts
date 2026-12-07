import { createApi, requestWrite } from "../../apiClient";
import type { ApiResponse } from "../../apiClient";

export interface SalonPalette {
  primary: string;
  sidebar: string;
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  border: string;
}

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
    timezone: string | null;
    logo_path: string | null;
    brand_color: string;
    brand_theme: string;
    brand_palette: SalonPalette | null;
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
