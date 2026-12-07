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

export function PageLoader({ label = "Loading your workspace" } = {}) {
  return (
    <div className="salon-skeleton-screen" role="status" aria-label={label}>
      <aside className="salon-skeleton-sidebar" aria-hidden="true">
        <div className="salon-skeleton-brand">
          <span className="salon-skeleton-block is-dark salon-skeleton-brand-icon" />
          <span className="salon-skeleton-block is-dark salon-skeleton-brand-name" />
        </div>
        <div className="salon-skeleton-nav">
          <span className="salon-skeleton-block is-dark salon-skeleton-nav-label" />
          <span className="salon-skeleton-block is-dark salon-skeleton-nav-item" />
          <span className="salon-skeleton-block is-dark salon-skeleton-nav-item" />
          <span className="salon-skeleton-block is-dark salon-skeleton-nav-item" />
          <span className="salon-skeleton-block is-dark salon-skeleton-nav-label" />
          <span className="salon-skeleton-block is-dark salon-skeleton-nav-item" />
          <span className="salon-skeleton-block is-dark salon-skeleton-nav-item" />
          <span className="salon-skeleton-block is-dark salon-skeleton-nav-item" />
          <span className="salon-skeleton-block is-dark salon-skeleton-nav-item" />
          <span className="salon-skeleton-block is-dark salon-skeleton-nav-label" />
          <span className="salon-skeleton-block is-dark salon-skeleton-nav-item" />
          <span className="salon-skeleton-block is-dark salon-skeleton-nav-item" />
        </div>
        <div className="salon-skeleton-account">
          <span className="salon-skeleton-block is-dark salon-skeleton-avatar" />
          <span className="salon-skeleton-account-lines">
            <span className="salon-skeleton-block is-dark salon-skeleton-line" />
            <span className="salon-skeleton-block is-dark salon-skeleton-line is-short" />
          </span>
        </div>
      </aside>
      <main className="salon-skeleton-main" aria-hidden="true">
        <header className="salon-skeleton-topbar">
          <span className="salon-skeleton-block salon-skeleton-topbar-mark" />
          <span className="salon-skeleton-topbar-actions">
            <span className="salon-skeleton-block salon-skeleton-action" />
            <span className="salon-skeleton-block salon-skeleton-avatar" />
          </span>
        </header>
        <section className="salon-skeleton-heading">
          <span className="salon-skeleton-heading-lines">
            <span className="salon-skeleton-block salon-skeleton-line is-heading" />
            <span className="salon-skeleton-block salon-skeleton-line is-subheading" />
          </span>
          <span className="salon-skeleton-block salon-skeleton-heading-action" />
        </section>
        <section className="salon-skeleton-stats">
          <article className="salon-skeleton-stat">
            <span className="salon-skeleton-block salon-skeleton-stat-icon" />
            <span className="salon-skeleton-stat-lines">
              <span className="salon-skeleton-block salon-skeleton-line is-short" />
              <span className="salon-skeleton-block salon-skeleton-line is-value" />
            </span>
          </article>
          <article className="salon-skeleton-stat">
            <span className="salon-skeleton-block salon-skeleton-stat-icon" />
            <span className="salon-skeleton-stat-lines">
              <span className="salon-skeleton-block salon-skeleton-line is-short" />
              <span className="salon-skeleton-block salon-skeleton-line is-value" />
            </span>
          </article>
          <article className="salon-skeleton-stat">
            <span className="salon-skeleton-block salon-skeleton-stat-icon" />
            <span className="salon-skeleton-stat-lines">
              <span className="salon-skeleton-block salon-skeleton-line is-short" />
              <span className="salon-skeleton-block salon-skeleton-line is-value" />
            </span>
          </article>
          <article className="salon-skeleton-stat">
            <span className="salon-skeleton-block salon-skeleton-stat-icon" />
            <span className="salon-skeleton-stat-lines">
              <span className="salon-skeleton-block salon-skeleton-line is-short" />
              <span className="salon-skeleton-block salon-skeleton-line is-value" />
            </span>
          </article>
        </section>
        <section className="salon-skeleton-content">
          <article className="salon-skeleton-panel salon-skeleton-table-panel">
            <div className="salon-skeleton-panel-heading">
              <span className="salon-skeleton-heading-lines">
                <span className="salon-skeleton-block salon-skeleton-line is-panel-title" />
                <span className="salon-skeleton-block salon-skeleton-line is-short" />
              </span>
              <span className="salon-skeleton-block salon-skeleton-panel-action" />
            </div>
            <span className="salon-skeleton-block salon-skeleton-search" />
            <div className="salon-skeleton-table">
              <div className="salon-skeleton-table-row is-header">
                <span className="salon-skeleton-block salon-skeleton-cell" />
                <span className="salon-skeleton-block salon-skeleton-cell" />
                <span className="salon-skeleton-block salon-skeleton-cell" />
                <span className="salon-skeleton-block salon-skeleton-cell" />
              </div>
              <div className="salon-skeleton-table-row">
                <span className="salon-skeleton-block salon-skeleton-cell is-name" />
                <span className="salon-skeleton-block salon-skeleton-cell is-detail" />
                <span className="salon-skeleton-block salon-skeleton-cell is-detail" />
                <span className="salon-skeleton-block salon-skeleton-cell is-status" />
              </div>
              <div className="salon-skeleton-table-row">
                <span className="salon-skeleton-block salon-skeleton-cell is-name" />
                <span className="salon-skeleton-block salon-skeleton-cell is-detail" />
                <span className="salon-skeleton-block salon-skeleton-cell is-detail" />
                <span className="salon-skeleton-block salon-skeleton-cell is-status" />
              </div>
              <div className="salon-skeleton-table-row">
                <span className="salon-skeleton-block salon-skeleton-cell is-name" />
                <span className="salon-skeleton-block salon-skeleton-cell is-detail" />
                <span className="salon-skeleton-block salon-skeleton-cell is-detail" />
                <span className="salon-skeleton-block salon-skeleton-cell is-status" />
              </div>
              <div className="salon-skeleton-table-row">
                <span className="salon-skeleton-block salon-skeleton-cell is-name" />
                <span className="salon-skeleton-block salon-skeleton-cell is-detail" />
                <span className="salon-skeleton-block salon-skeleton-cell is-detail" />
                <span className="salon-skeleton-block salon-skeleton-cell is-status" />
              </div>
            </div>
          </article>
          <div className="salon-skeleton-side-panels">
            <article className="salon-skeleton-panel salon-skeleton-summary-panel">
              <span className="salon-skeleton-block salon-skeleton-line is-panel-title" />
              <span className="salon-skeleton-block salon-skeleton-summary-value" />
              <span className="salon-skeleton-block salon-skeleton-line is-subheading" />
              <span className="salon-skeleton-block salon-skeleton-summary-chart" />
            </article>
            <article className="salon-skeleton-panel salon-skeleton-summary-panel">
              <span className="salon-skeleton-block salon-skeleton-line is-panel-title" />
              <span className="salon-skeleton-block salon-skeleton-list-item" />
              <span className="salon-skeleton-block salon-skeleton-list-item" />
              <span className="salon-skeleton-block salon-skeleton-list-item" />
            </article>
          </div>
        </section>
      </main>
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
