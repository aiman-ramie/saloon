import { apiErrorResponse, createApi, queryString, requestWrite } from "../../apiClient";
import type { ApiRecord, NumericInput, Page, Query } from "../../apiClient";
import { usePageData } from "../auth/usePageData";
import { invalidatePageData } from "../../queryClient";
import type { ModuleResult } from "../auth/usePageData";
import type { SalonPalette } from "../auth/authApi";

interface SalonInput { salon_name: string; owner_name: string; owner_phone: string; owner_email: string }
interface SalonThemeInput { brand_theme: string; brand_palette: SalonPalette | null }
interface CreateSalonInput extends SalonInput, SalonThemeInput { currency: string; package_id: NumericInput; initial_password: string }
interface UpdateSalonInput extends SalonInput, SalonThemeInput {}
interface SalonRow {
  salon_id: number;
  salon_name: string;
  owner_name: string | null;
  owner_phone: string | null;
  owner_email: string | null;
  registered_at: string | null;
  package_name: string | null;
  ends_before: string | null;
  subscription_status: keyof typeof statusLabels;
}
interface Package { id: number; name: string; term_months: number }
interface SalonBrand {
  name: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  logo_path: string | null;
  brand_theme: string;
  brand_palette: SalonPalette | null;
}
interface SubscriptionInput {
  action: "renew" | "change_package";
  starts_on: string;
  package_id?: NumericInput;
  renewal_note?: string | null;
}
interface Subscription { starts_on: string; subscription_history: ApiRecord[] }

interface PlatformReads {
  "/dashboard": {
    registered_salons: number;
    active_subscriptions: number;
    expiring_soon: number;
    expired: number;
    scheduled: number;
    unassigned: number;
    upcoming_expirations: Page<SalonRow>;
  };
  "/salons": Page<SalonRow>;
  "/salons/create": { currencies: string[]; packages: Package[] };
  [path: `/salons/${number}`]: { salon: SalonRow; today: string; branches: { id: number; name: string }[]; subscription_history: ApiRecord[]; salon_brand: SalonBrand };
  [path: `/salons/${number}/renew`]: ApiRecord;
}

const api = createApi("/api/v1/platform");

export function apiError(error: unknown): string {
  const response = apiErrorResponse(error);
  if (response?.status === 401 || response?.status === 419) return "Sign in as Super Admin to continue.";
  if (response?.status === 403) return "Super Admin access is required.";
  const messages = Object.values(response?.data?.errors ?? {}).flat();
  return messages.join(" ") || response?.data?.message || "Could not reach the salon server. Try again.";
}

export function usePlatformData<Path extends keyof PlatformReads & string>(path: Path, query = ""): ModuleResult<PlatformReads[Path]> {
  return usePageData<PlatformReads[Path]>(api, query ? `${path}?${query}` : path, apiError);
}

export function postPlatform(path: "/salons", payload: CreateSalonInput): Promise<{ salon_id: number; username: string }>;
export function postPlatform(path: `/salons/${number}/renew`, payload: SubscriptionInput): Promise<Subscription>;
export async function postPlatform(path: string, payload: CreateSalonInput | SubscriptionInput) {
  const data = await requestWrite(api, "post", path, payload);
  void invalidatePageData("/platform" + path);
  return data;
}

type PasswordInput = { password: string; password_confirmation: string };
export function updatePlatform(path: `/salons/${number}`, payload: UpdateSalonInput): Promise<SalonRow>;
export function updatePlatform(path: `/salons/${number}/owner-password`, payload: PasswordInput): Promise<null>;
export async function updatePlatform(path: string, payload: UpdateSalonInput | PasswordInput) {
  const data = await requestWrite(api, "patch", path, payload);
  void invalidatePageData("/platform" + path);
  return data;
}

export const statusLabels = {
  active: "Active",
  expiring_soon: "Expiring soon",
  expired: "Expired",
  scheduled: "Scheduled",
  unassigned: "Unassigned",
};

export function lastCoveredDay(value?: string | null) {
  if (!value) return "";
  const day = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() - 1);
  return day.toISOString().slice(0, 10);
}

export function salonRow(row: SalonRow) {
  return {
    id: row.salon_id, name: row.salon_name, ownerName: row.owner_name ?? "—",
    ownerPhone: row.owner_phone ?? "—", ownerEmail: row.owner_email ?? "—",
    registeredOn: row.registered_at?.slice(0, 10), packageName: row.package_name ?? "—",
    expiryDate: lastCoveredDay(row.ends_before), status: statusLabels[row.subscription_status],
  };
}

export function listQuery(query: string, page: number, perPage: number, extra: Query = {}) {
  return queryString({ search: query.trim(), page, per_page: perPage, ...extra });
}
