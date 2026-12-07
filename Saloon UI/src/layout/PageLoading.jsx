import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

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

function getSkeletonVariant(pathname) {
  const path = pathname.toLowerCase();
  const page = path.split("/").filter(Boolean).pop() || "";

  if (page === "receptionist-dashboard" || page === "platform-dashboard") return "dashboard";
  if (page === "chairs-and-live-floor") return "floor";
  if (page === "checkout-form") return "checkout";
  if (["walk-in-check-in", "assign-services-and-chair", "service-ticket-and-checkout"].includes(page)) return "workflow";
  if (page === "inventory-overview") return "inventory";
  if (path.includes("/finance-and-reports/") && (page.includes("report") || ["finance-overview", "daily-closing"].includes(page))) return "report";
  if (page === "keyboard-shortcuts") return "help";
  if (path.includes("/salon-settings/") && !page.endsWith("-form")
    && !["salon-profile-edit", "salon-logo-upload", "theme-and-colors"].includes(page)) return "settings";
  if (page.endsWith("-form") || page.startsWith("create-") || page.startsWith("renew-")
    || ["add-customer", "book-a-service", "close-day", "opening-float"].includes(page)
    || path.includes("/expense-correction-form/") || path.includes("/renew-subscription/")
    || ["salon-profile-edit", "salon-logo-upload", "theme-and-colors"].includes(page)) return "form";
  if (path.includes("/customer-history/") || path.includes("/product-detail/")
    || path.includes("/salon-details/") || path.includes("/previous-close/")
    || path.includes("/expense-detail/") || path.includes("/employee-profile/")
    || ["walk-in-details", "employee-profile", "expense-detail"].includes(page)) return "detail";
  return "list";
}

function SkeletonLine({ className = "" }) {
  return <span className={`salon-skeleton-block salon-skeleton-line ${className}`} />;
}

function SkeletonStats() {
  return (
    <section className="salon-skeleton-stats" aria-hidden="true">
      <article className="salon-skeleton-stat"><span className="salon-skeleton-block salon-skeleton-stat-icon" /><span className="salon-skeleton-stat-lines"><SkeletonLine className="is-short" /><SkeletonLine className="is-value" /></span></article>
      <article className="salon-skeleton-stat"><span className="salon-skeleton-block salon-skeleton-stat-icon" /><span className="salon-skeleton-stat-lines"><SkeletonLine className="is-short" /><SkeletonLine className="is-value" /></span></article>
      <article className="salon-skeleton-stat"><span className="salon-skeleton-block salon-skeleton-stat-icon" /><span className="salon-skeleton-stat-lines"><SkeletonLine className="is-short" /><SkeletonLine className="is-value" /></span></article>
      <article className="salon-skeleton-stat"><span className="salon-skeleton-block salon-skeleton-stat-icon" /><span className="salon-skeleton-stat-lines"><SkeletonLine className="is-short" /><SkeletonLine className="is-value" /></span></article>
    </section>
  );
}

function SkeletonTable({ className = "" }) {
  return (
    <div className={`salon-skeleton-table ${className}`} aria-hidden="true">
      <div className="salon-skeleton-table-row is-header">
        <span className="salon-skeleton-block salon-skeleton-cell" /><span className="salon-skeleton-block salon-skeleton-cell" />
        <span className="salon-skeleton-block salon-skeleton-cell" /><span className="salon-skeleton-block salon-skeleton-cell" />
      </div>
      <div className="salon-skeleton-table-row">
        <span className="salon-skeleton-block salon-skeleton-cell is-name" /><span className="salon-skeleton-block salon-skeleton-cell is-detail" />
        <span className="salon-skeleton-block salon-skeleton-cell is-detail" /><span className="salon-skeleton-block salon-skeleton-cell is-status" />
      </div>
      <div className="salon-skeleton-table-row">
        <span className="salon-skeleton-block salon-skeleton-cell is-name" /><span className="salon-skeleton-block salon-skeleton-cell is-detail" />
        <span className="salon-skeleton-block salon-skeleton-cell is-detail" /><span className="salon-skeleton-block salon-skeleton-cell is-status" />
      </div>
      <div className="salon-skeleton-table-row">
        <span className="salon-skeleton-block salon-skeleton-cell is-name" /><span className="salon-skeleton-block salon-skeleton-cell is-detail" />
        <span className="salon-skeleton-block salon-skeleton-cell is-detail" /><span className="salon-skeleton-block salon-skeleton-cell is-status" />
      </div>
      <div className="salon-skeleton-table-row">
        <span className="salon-skeleton-block salon-skeleton-cell is-name" /><span className="salon-skeleton-block salon-skeleton-cell is-detail" />
        <span className="salon-skeleton-block salon-skeleton-cell is-detail" /><span className="salon-skeleton-block salon-skeleton-cell is-status" />
      </div>
    </div>
  );
}

function SkeletonPanelHeading({ action = false }) {
  return (
    <div className="salon-skeleton-panel-heading" aria-hidden="true">
      <span className="salon-skeleton-heading-lines"><SkeletonLine className="is-panel-title" /><SkeletonLine className="is-short" /></span>
      {action && <span className="salon-skeleton-block salon-skeleton-panel-action" />}
    </div>
  );
}

function SkeletonField({ wide = false }) {
  return (
    <div className={`salon-skeleton-field${wide ? " is-wide" : ""}`} aria-hidden="true">
      <SkeletonLine className="is-field-label" />
      <span className="salon-skeleton-block salon-skeleton-input" />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <>
      <SkeletonStats />
      <section className="salon-skeleton-content">
        <article className="salon-skeleton-panel">
          <SkeletonPanelHeading action />
          <span className="salon-skeleton-block salon-skeleton-search" />
          <SkeletonTable />
        </article>
        <div className="salon-skeleton-side-panels">
          <article className="salon-skeleton-panel salon-skeleton-summary-panel">
            <SkeletonLine className="is-panel-title" /><span className="salon-skeleton-block salon-skeleton-summary-value" />
            <SkeletonLine className="is-subheading" /><span className="salon-skeleton-block salon-skeleton-summary-chart" />
          </article>
          <article className="salon-skeleton-panel salon-skeleton-summary-panel">
            <SkeletonLine className="is-panel-title" /><span className="salon-skeleton-block salon-skeleton-list-item" />
            <span className="salon-skeleton-block salon-skeleton-list-item" /><span className="salon-skeleton-block salon-skeleton-list-item" />
          </article>
        </div>
      </section>
    </>
  );
}

function ListSkeleton() {
  return (
    <article className="salon-skeleton-panel salon-skeleton-list-panel">
      <SkeletonPanelHeading action />
      <div className="salon-skeleton-list-toolbar">
        <span className="salon-skeleton-block salon-skeleton-search" />
        <span className="salon-skeleton-block salon-skeleton-filter" />
        <span className="salon-skeleton-block salon-skeleton-filter" />
        <span className="salon-skeleton-block salon-skeleton-toolbar-action" />
      </div>
      <SkeletonTable className="is-wide-table" />
      <div className="salon-skeleton-pagination" aria-hidden="true">
        <SkeletonLine className="is-short" />
        <span className="salon-skeleton-block salon-skeleton-page-number" />
        <span className="salon-skeleton-block salon-skeleton-page-number" />
        <span className="salon-skeleton-block salon-skeleton-page-number" />
      </div>
    </article>
  );
}

function FormSkeleton() {
  return (
    <>
      <SkeletonLine className="is-back-link" />
      <article className="salon-skeleton-panel salon-skeleton-form-panel">
        <SkeletonPanelHeading />
        <div className="salon-skeleton-fields">
          <SkeletonField /><SkeletonField /><SkeletonField /><SkeletonField /><SkeletonField /><SkeletonField />
          <SkeletonField wide />
        </div>
        <div className="salon-skeleton-form-actions" aria-hidden="true">
          <span className="salon-skeleton-block salon-skeleton-toolbar-action" />
          <span className="salon-skeleton-block salon-skeleton-toolbar-action is-primary" />
        </div>
      </article>
    </>
  );
}

function DetailSkeleton() {
  return (
    <>
      <article className="salon-skeleton-panel salon-skeleton-detail-hero">
        <span className="salon-skeleton-block salon-skeleton-detail-avatar" />
        <span className="salon-skeleton-heading-lines"><SkeletonLine className="is-panel-title" /><SkeletonLine className="is-subheading" /></span>
        <span className="salon-skeleton-block salon-skeleton-toolbar-action" />
      </article>
      <SkeletonStats />
      <section className="salon-skeleton-detail-grid">
        <article className="salon-skeleton-panel">
          <SkeletonPanelHeading />
          <div className="salon-skeleton-detail-rows">
            <SkeletonLine /><SkeletonLine /><SkeletonLine /><SkeletonLine /><SkeletonLine /><SkeletonLine />
          </div>
        </article>
        <article className="salon-skeleton-panel">
          <SkeletonPanelHeading />
          <span className="salon-skeleton-block salon-skeleton-summary-chart" />
          <SkeletonLine className="is-subheading" />
        </article>
        <article className="salon-skeleton-panel salon-skeleton-detail-table">
          <SkeletonPanelHeading />
          <SkeletonTable />
        </article>
      </section>
    </>
  );
}

function ReportSkeleton() {
  return (
    <>
      <article className="salon-skeleton-panel salon-skeleton-report-filters">
        <SkeletonField /><SkeletonField /><SkeletonField /><span className="salon-skeleton-block salon-skeleton-filter" />
      </article>
      <SkeletonStats />
      <section className="salon-skeleton-report-grid">
        <article className="salon-skeleton-panel"><SkeletonPanelHeading /><span className="salon-skeleton-block salon-skeleton-report-chart" /></article>
        <article className="salon-skeleton-panel"><SkeletonPanelHeading /><span className="salon-skeleton-block salon-skeleton-report-chart is-compact" /></article>
        <article className="salon-skeleton-panel salon-skeleton-report-table"><SkeletonPanelHeading action /><SkeletonTable /></article>
      </section>
    </>
  );
}

function SettingsSkeleton() {
  return (
    <section className="salon-skeleton-settings-layout">
      <nav className="salon-skeleton-panel salon-skeleton-settings-nav" aria-hidden="true">
        <SkeletonLine className="is-panel-title" />
        <span className="salon-skeleton-block salon-skeleton-list-item is-selected" />
        <span className="salon-skeleton-block salon-skeleton-list-item" />
        <span className="salon-skeleton-block salon-skeleton-list-item" />
        <span className="salon-skeleton-block salon-skeleton-list-item" />
      </nav>
      <article className="salon-skeleton-panel">
        <SkeletonPanelHeading action />
        <div className="salon-skeleton-fields"><SkeletonField /><SkeletonField /><SkeletonField /><SkeletonField /><SkeletonField wide /></div>
        <div className="salon-skeleton-settings-section"><SkeletonLine className="is-panel-title" /><SkeletonLine /><SkeletonLine className="is-subheading" /></div>
        <div className="salon-skeleton-form-actions" aria-hidden="true"><span className="salon-skeleton-block salon-skeleton-toolbar-action is-primary" /></div>
      </article>
    </section>
  );
}

function FloorSkeleton() {
  return (
    <section className="salon-skeleton-floor-layout">
      <article className="salon-skeleton-panel">
        <SkeletonPanelHeading action />
        <div className="salon-skeleton-chair-grid">
          <span className="salon-skeleton-block salon-skeleton-chair" /><span className="salon-skeleton-block salon-skeleton-chair" />
          <span className="salon-skeleton-block salon-skeleton-chair" /><span className="salon-skeleton-block salon-skeleton-chair" />
          <span className="salon-skeleton-block salon-skeleton-chair" /><span className="salon-skeleton-block salon-skeleton-chair" />
        </div>
      </article>
      <article className="salon-skeleton-panel">
        <SkeletonPanelHeading />
        <span className="salon-skeleton-block salon-skeleton-search" />
        <span className="salon-skeleton-block salon-skeleton-list-item" /><span className="salon-skeleton-block salon-skeleton-list-item" />
        <span className="salon-skeleton-block salon-skeleton-list-item" /><span className="salon-skeleton-block salon-skeleton-list-item" />
      </article>
      <article className="salon-skeleton-panel salon-skeleton-floor-table">
        <SkeletonPanelHeading action /><SkeletonTable />
      </article>
    </section>
  );
}

function WorkflowSkeleton({ checkout = false }) {
  return (
    <section className={`salon-skeleton-workflow-layout${checkout ? " is-checkout" : ""}`}>
      {!checkout && <article className="salon-skeleton-panel">
        <SkeletonPanelHeading action />
        <span className="salon-skeleton-block salon-skeleton-search" />
        <span className="salon-skeleton-block salon-skeleton-list-item" /><span className="salon-skeleton-block salon-skeleton-list-item" />
        <span className="salon-skeleton-block salon-skeleton-list-item" /><span className="salon-skeleton-block salon-skeleton-list-item" />
      </article>}
      <article className="salon-skeleton-panel">
        <SkeletonPanelHeading action />
        {checkout
          ? <><span className="salon-skeleton-block salon-skeleton-search" /><SkeletonTable className="is-wide-table" /><SkeletonLine className="is-subheading" /></>
          : <><div className="salon-skeleton-fields"><SkeletonField /><SkeletonField /><SkeletonField /><SkeletonField /></div><SkeletonTable /></>}
        <div className="salon-skeleton-form-actions" aria-hidden="true"><span className="salon-skeleton-block salon-skeleton-toolbar-action" /><span className="salon-skeleton-block salon-skeleton-toolbar-action is-primary" /></div>
      </article>
      {checkout && <article className="salon-skeleton-panel salon-skeleton-checkout-summary">
        <SkeletonPanelHeading />
        <SkeletonLine /><SkeletonLine /><SkeletonLine /><span className="salon-skeleton-block salon-skeleton-summary-value" />
        <div className="salon-skeleton-payment-options"><span className="salon-skeleton-block salon-skeleton-filter" /><span className="salon-skeleton-block salon-skeleton-filter" /></div>
        <span className="salon-skeleton-block salon-skeleton-toolbar-action is-primary" />
      </article>}
    </section>
  );
}

function InventorySkeleton() {
  return (
    <>
      <SkeletonStats />
      <section className="salon-skeleton-inventory-grid">
        <article className="salon-skeleton-panel"><SkeletonPanelHeading /><span className="salon-skeleton-block salon-skeleton-inventory-chart" /></article>
        <article className="salon-skeleton-panel"><SkeletonPanelHeading /><span className="salon-skeleton-block salon-skeleton-list-item" /><span className="salon-skeleton-block salon-skeleton-list-item" /><span className="salon-skeleton-block salon-skeleton-list-item" /></article>
        <article className="salon-skeleton-panel salon-skeleton-inventory-table"><SkeletonPanelHeading action /><SkeletonTable /></article>
      </section>
    </>
  );
}

function HelpSkeleton() {
  return (
    <>
      <span className="salon-skeleton-block salon-skeleton-search" />
      <section className="salon-skeleton-help-grid">
        <article className="salon-skeleton-panel"><SkeletonPanelHeading /><span className="salon-skeleton-block salon-skeleton-list-item" /><span className="salon-skeleton-block salon-skeleton-list-item" /><span className="salon-skeleton-block salon-skeleton-list-item" /></article>
        <article className="salon-skeleton-panel"><SkeletonPanelHeading /><span className="salon-skeleton-block salon-skeleton-list-item" /><span className="salon-skeleton-block salon-skeleton-list-item" /><span className="salon-skeleton-block salon-skeleton-list-item" /></article>
        <article className="salon-skeleton-panel"><SkeletonPanelHeading /><span className="salon-skeleton-block salon-skeleton-list-item" /><span className="salon-skeleton-block salon-skeleton-list-item" /><span className="salon-skeleton-block salon-skeleton-list-item" /></article>
      </section>
    </>
  );
}

export function PageLoader({ label = "Loading your workspace" } = {}) {
  const { pathname } = useLocation();
  const variant = getSkeletonVariant(pathname);
  return (
    <div className={`salon-skeleton-screen is-${variant}`} role="status" aria-label={label}>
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
        {variant === "dashboard" && <DashboardSkeleton />}
        {variant === "list" && <ListSkeleton />}
        {variant === "form" && <FormSkeleton />}
        {variant === "detail" && <DetailSkeleton />}
        {variant === "report" && <ReportSkeleton />}
        {variant === "settings" && <SettingsSkeleton />}
        {variant === "floor" && <FloorSkeleton />}
        {variant === "workflow" && <WorkflowSkeleton />}
        {variant === "checkout" && <WorkflowSkeleton checkout />}
        {variant === "inventory" && <InventorySkeleton />}
        {variant === "help" && <HelpSkeleton />}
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
