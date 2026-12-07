import { useTableFilters } from "../../components/useTableFilters";
import { TABLE_PAGE_SIZE } from "../../components/tablePagination";
import DetailTable from "../../components/DetailTable.jsx";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { useFrontDeskData } from "./frontDeskApi";
import SettingsPagination from "../../components/SettingsPagination.jsx";

function positionCustomerActions(event) {
  const button = event.currentTarget;
  const menu = document.getElementById(button.getAttribute("popovertarget"));
  const bounds = button.getBoundingClientRect();
  const menuHeight = 120;
  const gap = 6;
  const top = bounds.bottom + gap + menuHeight <= window.innerHeight
    ? bounds.bottom + gap
    : Math.max(gap, bounds.top - gap - menuHeight);

  menu.style.setProperty("--action-top", `${top}px`);
  menu.style.setProperty("--action-right", `${Math.max(gap, window.innerWidth - bounds.right)}px`);
}

export default function CustomerDirectoryPage() {
  const [query, setQuery] = useState("");
  const [requestedPage, setPage] = useState(1);
  const [filters, changeFilter] = useTableFilters(setPage);
  const result = useFrontDeskData("/customers", { page: requestedPage, per_page: TABLE_PAGE_SIZE, search: query.trim(), ...filters });
  const rows = result.data?.data ?? [];
  const offset = (result.data?.from ?? 1) - 1;

  return (
    <div className="fd-dashboard fd-workflow-page fd-customer-directory">
      <FrontDeskHeader title="Customer Directory" />
      <section className="fd-card fd-page-panel fd-register-panel" aria-labelledby="customer-list-title">
        <header className="fd-card-heading fd-table-section-heading">
          <h2 className="fd-table-heading" id="customer-list-title">Customers</h2>
        </header>
        <DetailTable title="Customer directory" result={result} wrapClassName="table-responsive fd-customer-table-wrap" className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <div className="fd-register-toolbar fd-table-toolbar">
              <div className="fd-detail-filters">
                <select className="fd-control fd-detail-filter" aria-label="All visit statuses" value={filters.visit_status ?? ""} onChange={(event) => changeFilter("visit_status", event.target.value)}>
                  <option value="">All visit statuses</option>
                  <option value="waiting">Waiting</option>
                  <option value="in_service">In service</option>
                  <option value="completed">Completed</option>
                  <option value="left_without_service">Left without service</option>
                </select>
                <label className="fd-control fd-detail-filter">
                  <span>Last visit</span>
                  <input type="date" value={filters.last_visit ?? ""} onChange={(event) => changeFilter("last_visit", event.target.value)} />
                </label>
              </div>
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input id="customer-search" name="customerSearch" type="search" aria-label="Search customers"
                    placeholder="Search name or mobile..." value={query}
                    onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
                </label>
                <div className="fd-table-filter-exports">{downloadControls}</div>
              </div>
            </div>
          )}>
          <thead>
            <tr>
              <th scope="col">No.</th>
              <th scope="col">Customer name</th>
              <th scope="col">Mobile number</th>
              <th scope="col">Last visit</th>
              <th scope="col">Waiting</th>
              <th scope="col">In service</th>
              <th scope="col">Left without service</th>
              <th scope="col">Completed visits</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((customer, index) => (
              <tr key={customer.id}>
                <td>{offset + index + 1}</td><td><strong>{customer.full_name}</strong></td><td>{customer.mobile}</td>
                <td>{customer.last_visit ?? "—"}</td>
                <td>{customer.waiting_visits ?? 0}</td>
                <td>{customer.in_service_visits ?? 0}</td>
                <td>{customer.left_without_service_visits ?? 0}</td>
                <td>{customer.completed_visits ?? 0}</td>
                <td className="fd-row-action-cell">
                  <button className="appointment-row-action" type="button" aria-label={`Actions for ${customer.full_name}`}
                    popovertarget={`customer-actions-${customer.id}`} onClick={positionCustomerActions}>•••</button>
                  <div className="appointment-row-actions fd-customer-actions" id={`customer-actions-${customer.id}`} popover="auto"
                    onClick={(event) => { if (event.target.closest("a")) event.currentTarget.hidePopover(); }}>
                    <Link to={`/front-desk-and-customers/customer-history/${customer.id}`}>
                      <SalonIcon name="eye" size={16} />View history
                    </Link>
                    <Link to={`/front-desk-and-customers/add-customer?customer=${customer.id}`}>
                      <SalonIcon name="edit" size={16} />Update customer
                    </Link>
                    <Link to={`/front-desk-and-customers/book-a-service?customer=${customer.id}`}>
                      <SalonIcon name="calendar" size={16} />Create booking
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
            {result.data && rows.length === 0 && <tr><td colSpan={9} className="text-center">No customers match your search.</td></tr>}
          </tbody>
        </DetailTable>
        <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} frontDesk pagination={result.data} onPage={setPage} label="customers" />
      </section>
    </div>
  );
}
