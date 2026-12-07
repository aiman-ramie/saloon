import { useTableFilters } from "../../components/useTableFilters";
import { TABLE_PAGE_SIZE } from "../../components/tablePagination";
import DetailTable from "../../components/DetailTable.jsx";
import { useFrontDeskData } from "./frontDeskApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import SettingsPagination from "../../components/SettingsPagination.jsx";
import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";

export default function ServiceTicketsPage() {
  const [query, setQuery] = useState("");
  const [requestedPage, setPage] = useState(1);
  const [params] = useSearchParams();
  const ticket = params.get("ticket");
  const [filters, changeFilter] = useTableFilters(setPage);
  const filterOptions = useFrontDeskData("/front-desk/form-options");
  const list = useFrontDeskData("/visits", { status: "in_service", page: requestedPage, per_page: TABLE_PAGE_SIZE, search: query.trim(), ...filters });
  const detail = useFrontDeskData(ticket ? `/tickets/${ticket}` : null);
  const rows = list.data?.data ?? [];
  const visit = detail.data?.visit;
  const isOpen = visit?.ticket_status === "open";

  return (
    <div className="fd-dashboard fd-workflow-page">
      <FrontDeskHeader title="Active Service Ticket & Checkout" />
      <SettingsLoad compact result={detail} />
      {visit && (
        <section className="fd-card fd-page-panel fd-ticket-status">
          <strong><SalonIcon name="user" /> {visit.customer_name}</strong>
          <span><SalonIcon name="chair" />{visit.chair_name ?? "—"}</span>
          <span>Staff: {visit.employee_name ?? "—"}</span>
          <span>Status: <span className={`fd-badge fd-${isOpen ? "green" : "neutral"}`}>{isOpen ? "In service" : visit.ticket_status}</span></span>
          {detail.data.invoice && <strong>Paid · {detail.data.invoice.currency} {detail.data.invoice.amount}</strong>}
        </section>
      )}
      <section className="fd-card fd-page-panel fd-register-panel" aria-labelledby="active-tickets-title">
        <header className="fd-card-heading fd-table-section-heading">
          <h2 className="fd-table-heading" id="active-tickets-title">Active tickets</h2>
        </header>
        <DetailTable title="Active tickets" result={list} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <div className="fd-register-toolbar fd-table-toolbar">
              <div className="fd-detail-filters">
                <select className="fd-control fd-detail-filter" aria-label="All staff" value={filters.employee_id ?? ""} onChange={(event) => changeFilter("employee_id", event.target.value)}>
                  <option value="">All staff</option>
                  {(filterOptions.data?.employees ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
                <select className="fd-control fd-detail-filter" aria-label="All chairs" value={filters.chair_id ?? ""} onChange={(event) => changeFilter("chair_id", event.target.value)}>
                  <option value="">All chairs</option>
                  {(filterOptions.data?.chairs ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </div>
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input id="active-ticket-search" name="ticketSearch" type="search" aria-label="Search active tickets"
                    placeholder="Search ticket, customer, chair or staff..." value={query}
                    onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
                </label>
                <div className="fd-table-filter-exports">{downloadControls}</div>
              </div>
            </div>
          )}>
          <thead>
            <tr>
              <th scope="col">Ticket</th>
              <th scope="col">Customer</th>
              <th scope="col">Chair</th>
              <th scope="col">Staff</th>
              <th scope="col">Status</th>
              <th scope="col">Amount</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>{rows.map((row) => <tr key={row.ticket_id}>
            <td>{row.ticket_id}</td><td>{row.customer_name}</td><td>{row.chair_name}</td><td>{row.employee_name}</td>
            <td><span className="fd-badge fd-green">In service</span></td><td>{row.ticket_total ?? "—"}</td>
            <td className="fd-row-action-cell">
              <button className="appointment-row-action" type="button" aria-label={`Actions for ${row.customer_name}`}
                popovertarget={`ticket-actions-${row.ticket_id}`} onClick={(event) => {
                  const button = event.currentTarget;
                  const bounds = button.getBoundingClientRect();
                  const menu = document.getElementById(button.getAttribute("popovertarget"));
                  const gap = 6;
                  const menuHeight = (row.ticket_status === "open" ? 2 : 1) * 34 + 12;
                  const top = bounds.bottom + gap + menuHeight <= window.innerHeight
                    ? bounds.bottom + gap
                    : Math.max(gap, bounds.top - gap - menuHeight);
                  menu.style.setProperty("--action-top", `${top}px`);
                  menu.style.setProperty("--action-right", `${Math.max(gap, window.innerWidth - bounds.right)}px`);
                }}>•••</button>
              <div className="appointment-row-actions" id={`ticket-actions-${row.ticket_id}`} popover="auto"
                onClick={(event) => { if (event.target.closest("a")) event.currentTarget.hidePopover(); }}>
                <Link to={`/front-desk-and-customers/walk-in-details?visit=${row.id}`}
                  aria-label={`View visit for ${row.customer_name}`}>
                  <SalonIcon name="eye" size={16} />View visit
                </Link>
                {row.ticket_status === "open" && (
                  <Link to={`/front-desk-and-customers/checkout-form?ticket=${row.ticket_id}`}
                    aria-label={`Checkout for ${row.customer_name}`}>
                    <SalonIcon name="wallet" size={16} />Checkout
                  </Link>
                )}
              </div>
            </td>
          </tr>)}
            {list.data && !rows.length && <tr><td colSpan={7} className="text-center">No tickets match your search.</td></tr>}
          </tbody>
        </DetailTable>
        <SettingsPagination filtering={list.filtering} loading={list.loading || list.refreshing || list.searching || list.filtering} frontDesk pagination={list.data} onPage={setPage} label="tickets" />
      </section>
    </div>
  );
}
