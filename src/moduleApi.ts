import { useState } from "react";
import type { AxiosRequestConfig } from "axios";
import { apiErrorResponse, queryString, requestWrite, salonApi } from "./apiClient";
import type { Query, WriteMethod } from "./apiClient";
import { usePageData } from "./pages/auth/usePageData";
import { invalidatePageData } from "./queryClient";
import type { ModuleResult } from "./pages/auth/usePageData";
import { showToast } from "./components/feedback.js";

function describeError(error: unknown): string {
  const response = apiErrorResponse(error);
  return Object.values(response?.data?.errors ?? {}).flat().join(" ")
    || response?.data?.message || "Could not reach the salon server. Try again.";
}

export function moduleRequests<Reads, Writes>() {
  function useData<Path extends keyof Reads & string>(path: Path | null, params: Query = {}): ModuleResult<Reads[Path]> {
    const url = path ? `${path}?${queryString(params)}` : null;
    return usePageData<Reads[Path]>(salonApi, url, describeError);
  }

  function useSave() {
    const [pending, setPending] = useState(false);

    async function save<Path extends keyof Writes & string>(
      method: WriteMethod, path: Path, fields: Writes[Path], message: string,
      onSuccess?: (data: unknown) => void, headers?: AxiosRequestConfig["headers"],
    ): Promise<void> {
      if (pending) return;
      setPending(true);
      try {
        const data = await requestWrite<unknown>(salonApi, method, path, fields, headers);
        void invalidatePageData(path);
        onSuccess?.(data);
        showToast(message);
      } catch (error) {
        showToast(describeError(error), "error");
      } finally {
        setPending(false);
      }
    }

    return { save, pending };
  }

  return { useData, useSave };
}
