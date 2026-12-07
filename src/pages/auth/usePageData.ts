import { useLayoutEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import type { AxiosInstance } from "axios";
import type { ApiResponse } from "../../apiClient";
import { usePageLoading } from "../../components/PageLoading.jsx";
import { pageStaleTime } from "../../queryClient";
import { useSession } from "./session";

export interface ModuleResult<Data> {
  data?: Data;
  previousData?: Data;
  loading?: boolean;
  refreshing?: boolean;
  searching?: boolean;
  filtering?: boolean;
  error?: string;
  refresh: () => void;
}

function isTableSearch(previousKey: string | null, nextKey: string | null) {
  if (!previousKey || !nextKey) return false;
  const [previousPath, previousQuery] = previousKey.split("?");
  const [nextPath, nextQuery] = nextKey.split("?");
  if (previousPath !== nextPath) return false;

  const previous = new URLSearchParams(previousQuery);
  const next = new URLSearchParams(nextQuery);
  const pageKey = next.has("page") ? "page" : "invoice_page";
  if (!next.has(pageKey) || (next.get(pageKey) !== "1" && next.get(pageKey) !== previous.get(pageKey))) return false;

  const changed = ["search", "daily_search"].some((field) => previous.get(field) !== next.get(field));
  for (const params of [previous, next]) {
    params.delete("search");
    params.delete("daily_search");
    params.delete(pageKey);
    params.sort();
  }
  return changed && previous.toString() === next.toString();
}

function waitForSearch(signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    function abort() {
      window.clearTimeout(timer);
      reject(signal.reason);
    }
    const timer = window.setTimeout(() => {
      signal.removeEventListener("abort", abort);
      resolve();
    }, 250);
    signal.addEventListener("abort", abort, { once: true });
    if (signal.aborted) abort();
  });
}

function isFilterChange(previousUri: string, nextUri: string) {
  const [previousPath, previousQuery] = previousUri.split("?");
  const [nextPath, nextQuery] = nextUri.split("?");
  if (previousPath !== nextPath) return false;
  const nextParams = new URLSearchParams(nextQuery);
  if (!nextParams.has("page") && !nextParams.has("invoice_page")) return false;

  function filters(query: string | undefined) {
    const params = new URLSearchParams(query);
    for (const name of ["search", "daily_search", "page", "invoice_page", "per_page"]) params.delete(name);
    params.sort();
    return params.toString();
  }
  return filters(previousQuery) !== filters(nextQuery);
}

export function usePageData<Data>(api: AxiosInstance, url: string | null, describeError: (error: unknown) => string): ModuleResult<Data> {
  const session = useSession();
  const lastRead = useRef<{ session: typeof session; uri: string; data: Data } | null>(null);
  const uri = url ? api.getUri({ url }) : "";
  const path = uri.split("?")[0].replace(/^\/api\/v1(?=\/)/, "");
  const previous = lastRead.current?.session === session ? lastRead.current : null;
  const searchChanged = Boolean(previous && isTableSearch(previous.uri, uri));
  const filtersChanged = Boolean(previous && isFilterChange(previous.uri, uri));
  const staleTime = pageStaleTime(path);
  const query = useQuery<Data>({
    queryKey: ["salon-api", session ? [session.id, session.salon_id, session.branch_id, session.role] : null, path, uri],
    enabled: Boolean(url && session),
    staleTime,
    gcTime: staleTime === 0 ? 0 : undefined,
    // Search and filter changes retain the last successful rows for this endpoint.
    placeholderData: (data) => searchChanged || filtersChanged ? data : undefined,
    queryFn: async ({ signal }) => {
      if (!url) throw new Error("Missing API URL.");
      if (searchChanged) await waitForSearch(signal);
      const { data } = await api.get<ApiResponse<Data>>(url, { signal });
      return data.data;
    },
  });

  useLayoutEffect(() => {
    if (uri && query.data !== undefined && !query.isPlaceholderData) {
      lastRead.current = { session, uri, data: query.data };
    }
  }, [uri, session, query.data, query.isPlaceholderData]);

  const loading = Boolean(url && query.isLoading);
  const searching = searchChanged && query.isFetching;
  usePageLoading(loading, Boolean(url));

  return {
    data: url ? query.data : undefined,
    previousData: url && previous?.uri.split("?")[0] === uri.split("?")[0] ? previous.data : undefined,
    loading,
    searching,
    filtering: filtersChanged && query.isFetching,
    error: url && query.isError ? describeError(query.error) : undefined,
    refresh: () => { if (url) void query.refetch({ cancelRefetch: false }); },
  };
}
