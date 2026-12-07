import type { AxiosError, AxiosInstance } from "axios";
import type { Session } from "./authApi";
import { queryClient } from "../../queryClient";
import { useSyncExternalStore } from "react";

let session: Session | null | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setSession(next: Session | null) {
  if (session !== next) queryClient.clear();
  session = next;
  for (const listener of listeners) listener();
}

export function useSession() {
  return useSyncExternalStore(subscribe, () => session);
}

export function watchSession(client: AxiosInstance) {
  client.interceptors.response.use(undefined, (error: AxiosError) => {
    if (error.response?.status === 401) setSession(null);
    return Promise.reject(error);
  });
}
