import React, { useLayoutEffect, useRef } from "react";

export default function SettingsPagination({ pagination, onPage, label, frontDesk = false, loading = false, filtering = false }) {
  const previous = useRef(null);
  useLayoutEffect(() => {
    if (!loading) previous.current = pagination;
  }, [pagination, loading]);
  const displayed = loading ? previous.current : pagination;
  if (!displayed) return null;
  const { current_page: page, last_page: last, from, to, total } = displayed;
  const firstVisiblePage = Math.max(1, Math.min(page - 2, last - 4));
  const pageNumbers = Array.from({ length: Math.min(last, 5) }, (_, index) => firstVisiblePage + index);

  return (
    <footer className={frontDesk ? "fd-table-footer" : "fd-table-footer settings-table-footer"}>
      <span aria-live="polite">{filtering ? "Updating results…" : total && from ? `Showing ${from}–${to} of ${total} ${label}` : `Showing 0 ${label}`}</span>
      <nav className="fd-pagination d-flex" aria-label={`${label} pages`} aria-busy={loading}>
        <button className="fd-control" type="button" disabled={loading || page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
        {pageNumbers.map((number) => (
          <button className={`fd-control ${number === page ? "fd-primary" : ""}`} key={number}
            type="button" disabled={loading} aria-current={number === page ? "page" : undefined}
            onClick={() => onPage(number)}>{number}</button>
        ))}
        <button className="fd-control" type="button" disabled={loading || page >= last} onClick={() => onPage(page + 1)}>Next</button>
      </nav>
    </footer>
  );
}
