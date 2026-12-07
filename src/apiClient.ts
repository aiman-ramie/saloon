import axios from "axios";
import type { AxiosInstance, AxiosRequestConfig } from "axios";
import { watchSession } from "./pages/auth/session";

export interface ApiResponse<Data> {
  data: Data;
}

interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string[]>;
}

export type WriteMethod = "post" | "patch" | "put" | "delete";
export type Query = Record<string, string | number | boolean | null | undefined>;
export type ApiRecord = Record<string, unknown>;
export type NumericInput = string | number;
export type EmptyInput = Record<string, never> | null | undefined;

export function queryString(params: Query): string {
  return new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)])).toString();
}

export interface Page<Row> {
  data: Row[];
  current_page: number;
  last_page: number;
  from: number | null;
  to: number | null;
  total: number;
}

export function createApi(baseURL: string, watch = true): AxiosInstance {
  const client = axios.create({ baseURL, headers: { Accept: "application/json" } });
  if (watch) watchSession(client);
  return client;
}

export const salonApi = createApi("/api/v1");

export async function requestWrite<Data>(
  client: AxiosInstance, method: WriteMethod, url: string, data?: unknown, headers?: AxiosRequestConfig["headers"],
): Promise<Data> {
  await axios.get("/sanctum/csrf-cookie");
  const response = await client.request<ApiResponse<Data>>({ method, url, data, headers });
  return response.data.data;
}

export function apiErrorResponse(error: unknown) {
  return axios.isAxiosError<ApiErrorBody>(error) ? error.response : undefined;
}
