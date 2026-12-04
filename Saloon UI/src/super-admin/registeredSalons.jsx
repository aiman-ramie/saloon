import { TABLE_PAGE_SIZE } from "../layout/tablePagination";
import DetailTable from "../layout/DetailTable.jsx";
import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../layout/FrontDeskHeader.jsx";
import SalonIcon from "../layout/SalonIcon.jsx";
import { formatSuperAdminDate } from "./superAdminData.js";

import { listQuery, salonRow, statusLabels, usePlatformData } from "./platformApi";


function openActionMenu(event, menuId, actionCount) {
  const bounds = event.currentTarget.getBoundingClientRect();
  const menu = document.getElementById(menuId);
  menu.style.setProperty("--action-right", `${window.innerWidth - bounds.right}px`);
  const menuHeight = actionCount * 34 + 12;
  const top = bounds.bottom + 4 + menuHeight <= window.innerHeight
    ? bounds.bottom + 4
    : Math.max(4, bounds.top - menuHeight - 4);
  menu.style.setProperty("--action-top", `${top}px`);
}

export default function RegisteredSalonsPage() {
  const [searchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState("");
  const [packageFilter, setPackageFilter] = useState("");
  const [query, setQuery] = useState("");
  const [requestedPage, setPage] = useState(1);
  const status = statusFilter || (searchParams.get("status") === "Expiring soon" && statusFilter !== null ? "expiring_soon" : "");
  const params = { ...(status && { status }), ...(packageFilter && { package_id: packageFilter }) };
  const result = usePlatformData("/salons", listQuery(query, requestedPage, TABLE_PAGE_SIZE, params));
  const options = usePlatformData("/salons/create");
  const pagination = result.data;
  const rows = pagination?.data.map(salonRow) ?? [];
  const page = pagination?.current_page ?? requestedPage;
  const pageCount = pagination?.last_page ?? page;
  const offset = (pagination?.from ?? 1) - 1;

  function closeMenu(event) {
    event.currentTarget.closest("[popover]")?.hidePopover();
  }

  return (
    <div className="fd-dashboard fd-workflow-page super-admin-page">
      <FrontDeskHeader title="Registered Salons" variant="super-admin" />
      <nav className="sa-breadcrumb" aria-label="Breadcrumb"><span>Super Admin</span><span aria-hidden="true">/</span><strong>Registered Salons</strong></nav>
      <div className="sa-page-intro">
        <p>View and manage all registered salons, their packages, renewal status and access.</p>
        <Link className="fd-control fd-primary" to="/super-admin/create-salon"><SalonIcon name="home" />Create salon</Link>
      </div>
      {options.error && !result.error && <p className="fd-form-error" role="alert">{options.error}</p>}
      <section className="fd-card fd-page-panel sa-salon-list-panel" aria-label="Salon directory">
        <header className="fd-card-heading fd-table-section-heading">
          <h2>Registered salons</h2>
        </header>
        <DetailTable title="Registered salons" result={result} className="table align-middle mb-0 fd-table fd-workflow-table sa-salon-table"
          toolbar={(downloadControls) => (
            <div className="fd-register-toolbar fd-table-toolbar">
              <label className="fd-field" htmlFor="sa-status-filter"><span>Status</span>
                <select className="fd-input" id="sa-status-filter" name="status" value={status} onChange={(event) => { setStatusFilter(event.target.value || null); setPage(1); }}>
                  <option value="">All statuses</option>
                  {Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
              </label>
              <label className="fd-field" htmlFor="sa-package-filter"><span>Package</span>
                <select className="fd-input" id="sa-package-filter" name="package" value={packageFilter} onChange={(event) => { setPackageFilter(event.target.value); setPage(1); }}>
                  <option value="">All packages</option>
                  {options.data?.packages.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </label>
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search sa-salon-search">
                  <SalonIcon name="search" />
                  <input id="sa-salon-search" name="salonSearch" type="search" maxLength={120} aria-label="Search salons by name, owner or phone"
                    placeholder="Search by salon name, owner or phone" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
                </label>
                <div className="fd-table-filter-exports">{downloadControls}</div>
              </div>
            </div>
          )}>
          <thead>
            <tr>
              <th scope="col">Salon name</th><th scope="col">Owner</th><th scope="col">Phone</th>
              <th scope="col">Registered on</th><th scope="col">Package</th><th scope="col">Expires on</th>
              <th scope="col">Status</th><th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((salon) => {
              const status = salon.status;
              const actionId = `super-admin-salon-actions-${salon.id}`;
              return (
                <tr key={salon.id}>
                  <td><strong>{salon.name}</strong></td>
                  <td>{salon.ownerName}</td>
                  <td>{salon.ownerPhone}</td>
                  <td>{formatSuperAdminDate(salon.registeredOn)}</td>
                  <td>{salon.packageName}</td>
                  <td>{formatSuperAdminDate(salon.expiryDate)}</td>
                  <td><span className={`sa-status-badge ${status === "Active" ? "is-active" : status === "Expired" ? "is-expired" : "is-expiring"}`}>{status}</span></td>
                  <td className="fd-row-action-cell">
                    <button className="appointment-row-action" type="button" aria-label={`Actions for ${salon.name}`}
                      popovertarget={actionId} onClick={(event) => openActionMenu(event, actionId, 2)}>•••</button>
                    <div className="appointment-row-actions" id={actionId} popover="auto">
                      <Link to={`/super-admin/salon-details/${salon.id}`}><SalonIcon name="user" size={16} />View salon</Link>
                      <Link to={`/super-admin/renew-subscription/${salon.id}`} onClick={closeMenu}><SalonIcon name="calendar" size={16} />Renew / change package</Link>
                    </div>
                  </td>
                </tr>
              );
            })}
            {pagination && rows.length === 0 && <tr><td colSpan={8} className="text-center">No salons match your filters.</td></tr>}
          </tbody>
        </DetailTable>
        <footer className="fd-table-footer sa-table-footer">
          <span aria-live="polite">{rows.length ? `Showing ${offset + 1}–${offset + rows.length} of ${pagination?.total} salons` : "Showing 0 salons"}</span>
          <nav className="fd-pagination d-flex" aria-label="Registered salon pages">
            <button className="fd-control" type="button" disabled={result.filtering || result.searching || page === 1} onClick={() => setPage(page - 1)} aria-label="Previous page">‹</button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
              <button key={number} className={`fd-control ${number === page ? "fd-primary" : ""}`}
                type="button" disabled={result.filtering || result.searching} aria-current={number === page ? "page" : undefined} onClick={() => setPage(number)}>{number}</button>
            ))}
            <button className="fd-control" type="button" disabled={result.filtering || result.searching || page === pageCount} onClick={() => setPage(page + 1)} aria-label="Next page">›</button>
          </nav>
        </footer>
      </section>
    </div>
  );
}
