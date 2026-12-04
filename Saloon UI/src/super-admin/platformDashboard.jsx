import { useTableFilters } from "../layout/useTableFilters";
import { TABLE_PAGE_SIZE } from "../layout/tablePagination";
import DetailTable from "../layout/DetailTable.jsx";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../layout/FrontDeskHeader.jsx";
import SalonIcon from "../layout/SalonIcon.jsx";
import { formatSuperAdminDate } from "./superAdminData.js";

import { listQuery, salonRow, usePlatformData } from "./platformApi";

export default function PlatformDashboardPage() {
  const [query, setQuery] = useState("");
  const [requestedPage, setPage] = useState(1);
  const [filters, changeFilter] = useTableFilters(setPage);
  const result = usePlatformData("/dashboard", listQuery(query, requestedPage, TABLE_PAGE_SIZE, filters));
  const filterOptions = usePlatformData("/salons/create");
  const metrics = result.data;
  const pagination = metrics?.upcoming_expirations;
  const rows = pagination?.data.map(salonRow) ?? [];
  const page = pagination?.current_page ?? requestedPage;
  const pageCount = pagination?.last_page ?? page;
  const offset = (pagination?.from ?? 1) - 1;

  return (
    <div className="fd-dashboard fd-workflow-page super-admin-page">
      <FrontDeskHeader title="Platform Dashboard" variant="super-admin" />
      <nav className="sa-breadcrumb" aria-label="Breadcrumb"><span>Super Admin</span><span aria-hidden="true">/</span><strong>Platform Dashboard</strong></nav>
      <div className="sa-quick-actions">
        <Link className="fd-control fd-primary" to="/super-admin/create-salon"><SalonIcon name="home" />Create salon</Link>
        <Link className="fd-control" to="/super-admin/registered-salons"><SalonIcon name="users" />View registered salons</Link>
        <Link className="fd-control" to="/super-admin/registered-salons?status=Expiring%20soon"><SalonIcon name="calendar" />Open expiring subscriptions</Link>
      </div>

      <section className="sa-metric-grid" aria-label="Platform subscription summary">
        <article className="fd-card sa-metric-card"><SalonIcon name="home" /><div><span>Registered salons</span><strong>{metrics?.registered_salons ?? "—"}</strong></div></article>
        <article className="fd-card sa-metric-card"><SalonIcon name="layers" /><div><span>Active subscriptions</span><strong>{metrics?.active_subscriptions ?? "—"}</strong></div></article>
        <article className="fd-card sa-metric-card"><SalonIcon name="calendar" /><div><span>Expiring soon</span><strong>{metrics?.expiring_soon ?? "—"}</strong></div></article>
        <article className="fd-card sa-metric-card"><SalonIcon name="calendarCheck" /><div><span>Expired</span><strong>{metrics?.expired ?? "—"}</strong></div></article>
      </section>

      <section className="fd-card fd-page-panel sa-expiry-panel" aria-label="Upcoming expirations">
        <header className="fd-card-heading fd-table-section-heading">
          <h2>Upcoming expirations</h2>
        </header>
        <DetailTable title="Upcoming expirations" result={result} className="table align-middle mb-0 fd-table fd-workflow-table sa-expiry-table"
          toolbar={(downloadControls) => (
            <header className="sa-panel-heading fd-table-toolbar">
              <div className="fd-detail-filters">
                <select className="fd-control fd-detail-filter" aria-label="Next 30 days" value={filters.expires_within ?? ""} onChange={(event) => changeFilter("expires_within", event.target.value)}>
                  <option value="">Next 30 days</option>
                  <option value="7">Next 7 days</option>
                  <option value="14">Next 14 days</option>
                </select>
                <select className="fd-control fd-detail-filter" aria-label="All packages" value={filters.package_id ?? ""} onChange={(event) => changeFilter("package_id", event.target.value)}>
                  <option value="">All packages</option>
                  {(filterOptions.data?.packages ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </div>
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input id="upcoming-salon-search" name="upcomingSalonSearch" type="search" maxLength={120} aria-label="Search expiring salons"
                    placeholder="Search salons..." value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
                </label>
                <div className="fd-table-filter-exports">{downloadControls}</div>
              </div>
            </header>
          )}>
          <thead>
            <tr><th scope="col">Salon</th><th scope="col">Plan</th><th scope="col">Expiry</th><th scope="col">Status</th><th scope="col">Actions</th></tr>
          </thead>
          <tbody>
            {rows.map((salon) => (
              <tr key={salon.id}>
                <td><strong>{salon.name}</strong></td>
                <td>{salon.packageName}</td>
                <td>{formatSuperAdminDate(salon.expiryDate)}</td>
                <td><span className="sa-status-badge is-expiring">Expiring soon</span></td>
                <td><Link className="fd-control sa-view-link" to={`/super-admin/salon-details/${salon.id}`}>View salon <SalonIcon name="arrow" size={16} /></Link></td>
              </tr>
            ))}
            {pagination && rows.length === 0 && <tr><td colSpan={5} className="text-center">No salons match your search.</td></tr>}
          </tbody>
        </DetailTable>
        <footer className="fd-table-footer sa-table-footer">
          <span aria-live="polite">{rows.length ? `Showing ${offset + 1}–${offset + rows.length} of ${pagination?.total} salons` : "Showing 0 salons"}</span>
          <nav className="fd-pagination d-flex" aria-label="Upcoming expiration pages">
            <button className="fd-control" type="button" disabled={result.filtering || result.searching || page === 1} onClick={() => setPage(page - 1)}>Previous</button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
              <button key={number} className={`fd-control ${number === page ? "fd-primary" : ""}`}
                type="button" disabled={result.filtering || result.searching} aria-current={number === page ? "page" : undefined} onClick={() => setPage(number)}>{number}</button>
            ))}
            <button className="fd-control" type="button" disabled={result.filtering || result.searching || page === pageCount} onClick={() => setPage(page + 1)}>Next</button>
          </nav>
        </footer>
      </section>
    </div>
  );
}
