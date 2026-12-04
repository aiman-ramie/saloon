import { TABLE_PAGE_SIZE } from "../layout/tablePagination";
import DetailTable from "../layout/DetailTable.jsx";
import React, { useState } from "react";
import SalonIcon from "../layout/SalonIcon.jsx";
import FrontDeskHeader from "../layout/FrontDeskHeader.jsx";
import { lastCoveredDay } from "../super-admin/platformApi";
import { formatSettingsDate } from "./salonSettingsData.js";
import { useSettingsData } from "./settingsApi";
import SettingsPagination from "./SettingsPagination.jsx";

export default function SubscriptionDetailsPage() {
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const result = useSettingsData("/salon/subscription", { page, per_page: TABLE_PAGE_SIZE, search: query.trim() });
  const history = result.data?.history;
  const today = result.data?.today;

  return (
    <div className="fd-dashboard fd-workflow-page settings-page">
      <FrontDeskHeader title="Subscription History" />
      <section className="fd-card fd-page-panel settings-subscription-history" aria-label="Subscription history records">
        <DetailTable title="Subscription history" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <div className="settings-list-heading justify-content-end">
              <div className="fd-table-filter-exports">{downloadControls}</div>
            <div className="settings-list-filters">
              <label className="fd-control fd-search fd-page-search">
                <SalonIcon name="search" />
                <input type="search" aria-label="Search subscription history by package" placeholder="Search by package…"
                  maxLength={120} value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
              </label>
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
        <SettingsPagination loading={result.loading || result.refreshing || result.searching || result.filtering} pagination={history} onPage={setPage} label="subscriptions" />
      </section>
    </div>
  );
}
