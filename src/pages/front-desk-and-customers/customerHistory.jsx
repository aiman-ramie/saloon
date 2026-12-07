import { useTableFilters } from "../../components/useTableFilters";
import { TABLE_PAGE_SIZE } from "../../components/tablePagination";
import DetailTable from "../../components/DetailTable.jsx";
import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { useFrontDeskData } from "./frontDeskApi";
import SettingsPagination from "../../components/SettingsPagination.jsx";


export default function CustomerHistoryPage() {
  const { customerId } = useParams();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [filters, changeFilter] = useTableFilters(setPage);
  const result = useFrontDeskData(`/customers/${customerId}/history`, { page, per_page: TABLE_PAGE_SIZE, search: query.trim(), ...filters });
  const customer = (result.data ?? result.previousData)?.customer;
  const visits = result.data?.visits;
  return (
    <div className="fd-dashboard fd-workflow-page">
      <FrontDeskHeader title="Customer History & Visit Details" />
      <section className="fd-card fd-page-panel fd-register-panel">
        <div className="fd-breadcrumb"><Link to="/front-desk-and-customers/customer-directory">Customer Directory</Link><span>/</span><span>Customer history</span></div>
        {!customer && result.error && <p className="fd-form-error" role="alert">{result.error}</p>}
        {customer && <>
        <h2 className="fd-customer-name">{customer.full_name}</h2>
        <p className="fd-customer-mobile"><SalonIcon name="phone" />{customer.mobile}</p>
        <div className="fd-customer-stats">
          <article className="fd-card fd-customer-stat"><SalonIcon name="calendarCheck" /><div><span>Completed visits</span><strong>{customer.completed_visits ?? 0}</strong></div></article>
          <article className="fd-card fd-customer-stat"><SalonIcon name="calendar" /><div><span>Last visit</span><strong>{customer.last_visit ?? "—"}</strong></div></article>
          <article className="fd-card fd-customer-stat"><SalonIcon name="coins" /><div><span>Lifetime paid</span><strong>{customer.currency} {customer.lifetime_paid ?? 0}</strong></div></article>
        </div>
        <header className="fd-card-heading fd-table-section-heading">
          <h2>Visit history</h2>
        </header>
        <DetailTable title="Visit history" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <div className="fd-register-toolbar fd-history-toolbar fd-table-toolbar">
              <div className="fd-detail-filters">
                <select className="fd-control fd-detail-filter" aria-label="All visit statuses" value={filters.status ?? ""} onChange={(event) => changeFilter("status", event.target.value)}>
                  <option value="">All visit statuses</option>
                  <option value="waiting">Waiting</option>
                  <option value="in_service">In service</option>
                  <option value="completed">Completed</option>
                  <option value="left_without_service">Left without service</option>
                </select>
                <label className="fd-control fd-detail-filter">
                  <span>From</span>
                  <input type="date" value={filters.from ?? ""} onChange={(event) => changeFilter("from", event.target.value)} />
                </label>
                <label className="fd-control fd-detail-filter">
                  <span>To</span>
                  <input type="date" value={filters.to ?? ""} onChange={(event) => changeFilter("to", event.target.value)} />
                </label>
              </div>
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input id="visit-history-search" name="visitHistorySearch" type="search" aria-label="Search visit history"
                    placeholder="Search visit history..." value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
                </label>
                <div className="fd-table-filter-exports">{downloadControls}</div>
              </div>
            </div>
          )}>
          <thead>
            <tr>
              <th scope="col">No.</th>
              <th scope="col">Visit date</th>
              <th scope="col">Services</th>
              <th scope="col">Staff</th>
              <th scope="col">Paid amount</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>{(visits?.data ?? []).map((visit, index) => <tr key={visit.id}>
            <td>{(visits.from ?? 1) + index}</td>
            <td>{visit.business_date}</td>
            <td>{visit.service_names?.join(", ") || "—"}</td>
            <td>{visit.employee_name ?? "—"}</td>
            <td>{visit.amount == null ? "—" : `${visit.currency} ${visit.amount}`}</td>
            <td><span className="fd-badge fd-neutral">{visit.status.replaceAll("_", " ")}</span></td>
          </tr>)}</tbody>
        </DetailTable>
        <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} frontDesk pagination={visits} onPage={setPage} label="visits" />
        </>}
      </section>
    </div>
  );
}
