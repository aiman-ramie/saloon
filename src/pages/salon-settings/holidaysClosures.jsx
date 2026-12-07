import { TABLE_PAGE_SIZE } from "../../components/tablePagination";
import DetailTable from "../../components/DetailTable.jsx";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { useSettingsData, useSettingsSave } from "./settingsApi";
import SettingsPagination from "../../components/SettingsPagination.jsx";
import { confirmAction } from "../../components/feedback.js";
import { formatSettingsDate, formatSettingsTime } from "./salonSettingsData.js";

const referenceDate = "2025-01-14";

export default function HolidaysClosuresPage() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const { save, pending } = useSettingsSave();
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const result = useSettingsData("/salon/closures", {
    search: query.trim(), page, per_page: TABLE_PAGE_SIZE,
    ...(statusFilter !== "All statuses" && { is_all_day: statusFilter === "Closed" ? 1 : 0 }),
  });
  const rows = (result.data?.data ?? []).map((row) => ({
    id: row.id, name: row.name, startDate: row.closure_date, startTime: row.starts_at,
    endTime: row.ends_at, allDay: Boolean(row.is_all_day), repeatsYearly: Boolean(row.repeats_yearly),
    status: row.is_all_day ? "Closed" : "Partially Closed",
  }));

  async function removeHoliday(holiday) {
    if (pending || !await confirmAction({ title: "Remove this closure?", message: holiday.name, confirmLabel: "Remove closure", destructive: true })) return;
    await save("delete", `/salon/closures/${holiday.id}`, null, "Closure removed.", () => {
      if (page > 1 && rows.length === 1) setPage(page - 1);
      result.refresh();
    });
  }

  function closeMenu(event) {
    event.currentTarget.closest("[popover]")?.hidePopover();
  }

  return (
    <div className="fd-dashboard fd-workflow-page settings-page">
      <FrontDeskHeader title="Holidays & Closures">
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>
      <p className="settings-page-description">Manage public holidays, salon closures, and special non-working days. Bookings will be blocked for the selected dates and times.</p>

      <div className="settings-list-action">
        <Link className="fd-control fd-primary" to="/salon-settings/holiday-form"><SalonIcon name="plus" />Add holiday / closure</Link>
      </div>
      <section className="fd-card fd-page-panel fd-register-panel settings-holidays-list" aria-labelledby="holidays-list-title">
        <header className="fd-card-heading fd-table-section-heading">
          <h2 id="holidays-list-title">Holidays & Closures</h2>
        </header>
        <DetailTable title="Holidays and closures" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <header className="settings-list-heading fd-table-toolbar">
            <div className="settings-list-filters">
              <select className="fd-input" id="holiday-status-filter" name="statusFilter" aria-label="Filter by status" value={statusFilter}
                onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}>
                <option>All statuses</option>
                <option>Closed</option>
                <option>Partially Closed</option>
              </select>
            </div>
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input id="holiday-search" name="holidaySearch" type="search" maxLength={120} aria-label="Search holidays and closures"
                    placeholder="Search by name..." value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
                </label>
                <div className="fd-table-filter-exports">{downloadControls}</div>
              </div>
            </header>
          )}>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Date</th>
              <th scope="col">All day</th>
              <th scope="col">Time</th>
              <th scope="col">Repeats yearly</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((holiday) => {
              const actionId = `holiday-actions-${holiday.id}`;
              return (
                <tr key={holiday.id}>
                  <td>{holiday.name}</td>
                  <td>{formatSettingsDate(holiday.startDate)}</td>
                  <td>{holiday.allDay ? "Yes" : "No"}</td>
                  <td>{holiday.allDay ? "—" : `${formatSettingsTime(holiday.startTime)} – ${formatSettingsTime(holiday.endTime)}`}</td>
                  <td>{holiday.repeatsYearly ? "Yes" : "No"}</td>
                  <td><span className={`settings-status-badge ${holiday.status === "Closed" ? "is-closed" : "is-warning"}`}>{holiday.status}</span></td>
                  <td className="fd-row-action-cell">
                    <button className="appointment-row-action" type="button" aria-label={`Actions for ${holiday.name}`}
                      popovertarget={actionId} onClick={(event) => {
                        const bounds = event.currentTarget.getBoundingClientRect();
                        const menu = document.getElementById(actionId);
                        menu.style.setProperty("--action-right", `${window.innerWidth - bounds.right}px`);
                        const menuHeight = 2 * 34 + 12;
                        const top = bounds.bottom + 4 + menuHeight <= window.innerHeight
                          ? bounds.bottom + 4
                          : Math.max(4, bounds.top - menuHeight - 4);
                        menu.style.setProperty("--action-top", `${top}px`);
                      }}>•••</button>
                    <div className="appointment-row-actions" id={actionId} popover="auto">
                      <Link to={`/salon-settings/holiday-form?holidayId=${holiday.id}`}><SalonIcon name="edit" size={16} />Edit closure</Link>
                      <button className="settings-danger-action" type="button" onClick={(event) => { removeHoliday(holiday); closeMenu(event); }}>
                        <SalonIcon name="close" size={16} />Remove future closure
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {result.data && rows.length === 0 && <tr><td colSpan={7} className="text-center">No holidays match your filters.</td></tr>}
          </tbody>
        </DetailTable>
        <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} pagination={result.data} onPage={setPage} label="closures" />
      </section>

    </div>
  );
}
