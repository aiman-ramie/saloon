import { useTableFilters } from "../../components/useTableFilters";
import { TABLE_PAGE_SIZE } from "../../components/tablePagination";
import DetailTable from "../../components/DetailTable.jsx";
import React, { useState } from "react";
import SalonIcon from "../../components/SalonIcon.jsx";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import { lastCoveredDay } from "../super-admin/platformApi";
import { formatSettingsDate } from "./salonSettingsData.js";
import { useSettingsData } from "./settingsApi";
import SettingsPagination from "../../components/SettingsPagination.jsx";

export default function SubscriptionDetailsPage() {
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [filters, changeFilter] = useTableFilters(setPage);
  const result = useSettingsData("/salon/subscription", { page, per_page: TABLE_PAGE_SIZE, search: query.trim(), ...filters });
  const history = result.data?.history;
  const today = result.data?.today;

  return (
    <div className="fd-dashboard fd-workflow-page settings-page">
      <FrontDeskHeader title="Subscription History" />
      <section className="fd-card fd-page-panel settings-subscription-history" aria-label="Subscription history records">
        <header className="fd-card-heading fd-table-section-heading">
          <h2>Subscription history</h2>
        </header>
        <DetailTable title="Subscription history" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <div className="settings-list-heading fd-table-toolbar">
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
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input type="search" aria-label="Search subscription history by package" placeholder="Search by package…"
                    maxLength={120} value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
                </label>
                <div className="fd-table-filter-exports">{downloadControls}</div>
              </div>
            </div>
          )}>
            <thead><tr><th scope="col">Package</th><th scope="col">Period</th><th scope="col">Status</th></tr></thead>
            <tbody>
              {history?.data.map((term) => {
                const status = term.superseded_at ? "Superseded" : term.starts_on > today ? "Scheduled" : term.ends_before <= today ? "Expired" : "Active";
                return (
                  <tr key={term.id}>
                    <td>{term.package_name}</td>
                    <td>{formatSettingsDate(term.starts_on)} – {formatSettingsDate(lastCoveredDay(term.ends_before))}</td>
                    <td><span className={`settings-status-badge ${status === "Active" ? "is-open" : status === "Scheduled" ? "is-warning" : "is-closed"}`}>{status}</span></td>
                  </tr>
                );
              })}
              {history && !history.data.length && <tr><td colSpan={3}>{query.trim() ? "No subscriptions match your search." : "No subscription history."}</td></tr>}
            </tbody>
          </DetailTable>
        <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} pagination={history} onPage={setPage} label="subscriptions" />
      </section>
    </div>
  );
}
