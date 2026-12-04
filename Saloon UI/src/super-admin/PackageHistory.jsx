import DetailTable from "../layout/DetailTable.jsx";
import React from "react";
import { lastCoveredDay } from "./platformApi";
import { formatSuperAdminDate } from "./superAdminData.js";

export default function PackageHistory({ terms = [], today, brand }) {
  return (
    <div className="sa-history-section">
      <header className="sa-section-heading"><h2>Package history</h2></header>
      <DetailTable title="Package history" brand={brand} className="table align-middle mb-0 fd-table fd-workflow-table sa-history-table">
          <thead><tr><th scope="col">#</th><th scope="col">Package</th><th scope="col">From</th><th scope="col">To</th><th scope="col">Status</th></tr></thead>
          <tbody>
            {terms.map((term) => {
              const start = term.starts_on.slice(0, 10);
              const end = term.ends_before.slice(0, 10);
              const status = term.superseded_at ? "Superseded" : start > today ? "Scheduled" : end <= today ? "Expired" : "Active";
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
            {terms.length === 0 && <tr><td colSpan={5} className="text-center">No package history yet.</td></tr>}
          </tbody>
        </DetailTable>
    </div>
  );
}
