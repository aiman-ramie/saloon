import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";

const PageLoadingContext = createContext(null);

export function usePageLoading(loading, enabled) {
  const report = useContext(PageLoadingContext);

  useLayoutEffect(() => {
    if (!report || !enabled) return;
    const token = Symbol();
    report(token, loading);
    return () => report(token, false);
  }, [report, loading, enabled]);
}

export function PageLoader() {
  return (
    <div className="salon-content-loader" role="status" aria-label="Loading screen">
      <span className="salon-session-loader" aria-hidden="true" />
    </div>
  );
}

export default function PageLoading({ children }) {
  const pending = useRef(new Set());
  const [observed, setObserved] = useState(false);
  const [count, setCount] = useState(0);
  const [ready, setReady] = useState(false);

  const report = useCallback((token, active) => {
    setObserved(true);
    if (active) pending.current.add(token);
    else pending.current.delete(token);
    setCount(pending.current.size);
  }, []);

  useEffect(() => {
    if (ready || count || !observed) return;
    // Allow dependent requests to register before revealing the page.
    const frame = window.requestAnimationFrame(() => {
      if (!pending.current.size) setReady(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [count, ready, observed]);

  const loading = !ready && count > 0;
  return (
    <PageLoadingContext.Provider value={report}>
      <div className={`salon-page-frame${loading ? " is-loading" : ""}`} aria-busy={loading}>
        <div className="salon-page-body">{children}</div>
        {loading && <PageLoader />}
      </div>
    </PageLoadingContext.Provider>
  );
}
