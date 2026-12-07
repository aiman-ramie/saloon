import { useState } from "react";

export function useTableFilters(resetPage) {
  const [filters, setFilters] = useState({});

  function changeFilter(key, value) {
    setFilters((current) => {
      const next = { ...current, [key]: value || undefined };
      if (next.from && next.to && next.from > next.to) {
        next[key === "from" ? "to" : "from"] = undefined;
      }
      return next;
    });
    resetPage?.(1);
  }

  return [filters, changeFilter];
}
