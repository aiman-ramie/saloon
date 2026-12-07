import { QueryClient } from "@tanstack/react-query";
import type { QueryFilters } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: false, refetchOnWindowFocus: false },
    mutations: { retry: false },
  },
});

const frontDesk = ["/customers", "/appointments", "/visits", "/tickets", "/front-desk"];
const inventory = ["/services", "/products", "/stock-history", "/stock-corrections", "/inventory"];
const hr = ["/employees", "/shifts", "/leaves", "/attendance", "/salary-payments"];
const finance = ["/expenses", "/daily-closings", "/reports"];

function matches(path: string, prefixes: string[]) {
  return prefixes.some((prefix) => path === prefix || path.startsWith(prefix + "/"));
}

export function pageStaleTime(path: string) {
  if (path === "/services" || path === "/salon/opening-hours" || path === "/platform/salons/create") return 300_000;
  if (/\/(available-staff|assignment-options|preview|checkout)$/.test(path) || path === "/front-desk/live-floor") return 0;
  return 30_000;
}

export function invalidatePageData(path: string) {
  // Include screens whose totals or form options depend on the record that changed.
  let affected = [path];
  if (matches(path, ["/platform"])) affected = ["/platform"];
  else if (matches(path, ["/tickets", "/visits"])) affected = [...frontDesk, ...inventory, ...finance];
  else if (matches(path, frontDesk)) affected = frontDesk;
  else if (matches(path, inventory)) affected = [...inventory, ...frontDesk, ...finance];
  else if (matches(path, hr)) affected = [...hr, ...frontDesk, ...finance];
  else if (matches(path, finance)) affected = [...finance, "/front-desk/dashboard", "/customers"];
  else if (matches(path, ["/salon/profile"])) affected = ["/salon", ...frontDesk, ...hr, ...finance, ...inventory];
  else if (matches(path, ["/salon"])) affected = ["/salon", ...frontDesk];

  const filters: QueryFilters = {
    queryKey: ["salon-api"],
    predicate: ({ queryKey }) => typeof queryKey[2] === "string" && matches(queryKey[2], affected),
  };
  // A request started before the save must not replace the newly invalidated rows.
  void queryClient.cancelQueries(filters);
  return queryClient.invalidateQueries(filters);
}
