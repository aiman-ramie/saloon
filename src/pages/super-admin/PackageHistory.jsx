import { useTableFilters } from "../../components/useTableFilters";
import DetailTable from "../../components/DetailTable.jsx";
import React from "react";
import { lastCoveredDay } from "./platformApi";
import { formatSuperAdminDate } from "./superAdminData.js";

export default function PackageHistory({ terms = [], today, brand }) {
  const [filters, changeFilter] = useTableFilters();
  const visibleTerms = terms.map((term) => {
    const start = term.starts_on.slice(0, 10);
    const end = term.ends_before.slice(0, 10);
    const status = term.superseded_at ? "Superseded" : start > today ? "Scheduled" : end <= today ? "Expired" : "Active";
    return { ...term, start, end, status };
  }).filter(({ start, status }) =>
    (!filters.status || status.toLowerCase() === filters.status)
    && (!filters.from || start >= filters.from)
    && (!filters.to || start <= filters.to)
  );

  return (
    <div className="sa-history-section">
      <header className="sa-section-heading"><h2>Package history</h2></header>
      <DetailTable title="Package history" brand={brand} toolbar={(downloadControls) => (
        <div className="fd-table-toolbar">
          <div className="fd-detail-filters">
            <select className="fd-control fd-detail-filter" aria-label="All statuses" value={filters.status ?? ""} onChange={(event) => changeFilter("status", event.target.value)}>
                  <option value="">All statuses</option>
                  <option value="active">Active</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="expired">Expired</option>
                  <option value="superseded">Superseded</option>
                </select>
            <label className="fd-control fd-detail-filter">
                  <span>Starts from</span>
                  <input type="date" value={filters.from ?? ""} onChange={(event) => changeFilter("from", event.target.value)} />
                </label>
            <label className="fd-control fd-detail-filter">
                  <span>Starts to</span>
                  <input type="date" value={filters.to ?? ""} onChange={(event) => changeFilter("to", event.target.value)} />
                </label>
          </div>
          <div className="fd-table-search-tools">{downloadControls}</div>
        </div>
      )} className="table align-middle mb-0 fd-table fd-workflow-table sa-history-table">
          <thead><tr><th scope="col">#</th><th scope="col">Package</th><th scope="col">From</th><th scope="col">To</th><th scope="col">Status</th></tr></thead>
          <tbody>
            {visibleTerms.map((term) => {
              const { start, end, status } = term;
              return (
                <tr key={term.id}>
                  <td>{term.id}</td>
                  <td>{term.package_name}</td>
                  <td>{formatSuperAdminDate(start)}</td>
                  <td>{formatSuperAdminDate(lastCoveredDay(end))}</td>
                  <td><span className={`sa-status-badge ${status === "Active" ? "is-active" : status === "Scheduled" ? "is-expiring" : "is-expired"}`}>{status}</span></td>
                </tr>
              );
            })}
            {visibleTerms.length === 0 && <tr><td colSpan={5} className="text-center">No matching package history.</td></tr>}
          </tbody>
        </DetailTable>
    </div>
  );
}
