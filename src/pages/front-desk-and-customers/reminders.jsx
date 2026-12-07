import { TABLE_PAGE_SIZE } from "../../components/tablePagination";
import DetailTable from "../../components/DetailTable.jsx";
import { useFrontDeskData, useFrontDeskSave } from "./frontDeskApi";
import SettingsPagination from "../../components/SettingsPagination.jsx";
import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";

export default function RemindersPage() {
  const [query, setQuery] = useState("");
  const [date, setDate] = useState("");
  const [outcome, setOutcome] = useState("");
  const [params] = useSearchParams();
  const appointment = params.get("appointment");
  const [page, setPage] = useState(1);
  const result = useFrontDeskData("/appointments/reminders", {
    page, per_page: TABLE_PAGE_SIZE, search: query.trim(), date, outcome, ...(appointment ? { appointment_id: appointment } : {}),
  });
  const { save, pending } = useFrontDeskSave();
  const rows = result.data?.data ?? [];
  const labels = { pending: "Pending", contacted: "Contacted", no_response: "No response" };
  const colors = { pending: "yellow", contacted: "green", no_response: "red" };
  return (
    <div className="fd-dashboard fd-workflow-page">
      <FrontDeskHeader title="Appointments & Reminders" />
      <section className="fd-card fd-page-panel fd-register-panel" aria-labelledby="reminder-queue-title">
        <header className="fd-card-heading fd-table-section-heading">
          <div className="fd-table-heading-group">
            <h2 className="fd-table-heading" id="reminder-queue-title">Reminder queue</h2>
            {appointment && <Link className="fd-table-link" to="/front-desk-and-customers/appointments-and-reminders"
              onClick={() => { setDate(""); setOutcome(""); setQuery(""); setPage(1); }}>View all upcoming reminders</Link>}
          </div>
        </header>
        <DetailTable title="Appointments and reminders" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <div className="fd-register-toolbar fd-table-toolbar">
            <label className="fd-control fd-select fd-date">
              <SalonIcon name="calendar" size={18} />
              <span>Date: {date || (appointment ? "Any" : "Upcoming")}</span>
              <SalonIcon name="down" size={17} />
              <input type="date" aria-label="Filter reminders by date" value={date}
                onClick={(event) => event.currentTarget.showPicker?.()}
                onChange={(event) => { setDate(event.target.value); setPage(1); }} />
            </label>
            {date && <button className="fd-control fd-icon-control" type="button" aria-label="Clear date filter"
              onClick={() => { setDate(""); setPage(1); }}><SalonIcon name="close" size={17} /></button>}
            <label className="fd-control fd-select">
              <span>Outcome: {labels[outcome] ?? "All"}</span>
              <SalonIcon name="down" size={17} />
              <select aria-label="Filter by reminder outcome" value={outcome}
                onChange={(event) => { setOutcome(event.target.value); setPage(1); }}>
                <option value="">All outcomes</option>
                <option value="pending">Pending</option>
                <option value="contacted">Contacted</option>
                <option value="no_response">No response</option>
              </select>
            </label>
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input id="reminder-search" name="reminderSearch" type="search" maxLength={120} aria-label="Search reminders"
                    placeholder="Search customer or mobile..." value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
                </label>
                <div className="fd-table-filter-exports">{downloadControls}</div>
              </div>
            </div>
          )}>
          <thead>
            <tr>
              <th scope="col">No.</th>
              <th scope="col">Time</th>
              <th scope="col">Customer</th>
              <th scope="col">Mobile</th>
              <th scope="col">Services</th>
              <th scope="col">Reminder outcome</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>{rows.map((row, index) => {
            return (
              <tr key={row.id}>
                <td>{(result.data?.from ?? 1) + index}</td>
                <td>{row.starts_at?.slice(0, 16).replace("T", " ")}</td>
                <td>{row.customer_name}</td>
                <td>{row.mobile}</td>
                <td>{row.services.map((service) => service.name).join(", ")}</td>
                <td><span className={`fd-badge fd-${colors[row.reminder_outcome] ?? "yellow"}${(row.reminder_outcome ?? "pending") === "pending" ? " fd-reminder-pending" : ""}`}>{labels[row.reminder_outcome] ?? "Pending"}</span></td>
                <td>
                  <button className="appointment-row-action" type="button" aria-label={`Actions for ${row.customer_name}`}
                    popovertarget={`reminder-actions-${row.id}`} onClick={(event) => {
                      const bounds = event.currentTarget.getBoundingClientRect();
                      const menu = document.getElementById(`reminder-actions-${row.id}`);
                      menu.style.setProperty("--action-right", `${window.innerWidth - bounds.right}px`);
                      const menuHeight = 3 * 34 + 12;
                      const top = bounds.bottom + 4 + menuHeight <= window.innerHeight
                        ? bounds.bottom + 4
                        : Math.max(4, bounds.top - menuHeight - 4);
                      menu.style.setProperty("--action-top", `${top}px`);
                    }}>•••</button>
                  <div className="appointment-row-actions" id={`reminder-actions-${row.id}`} popover="auto">
                    <button type="button" disabled={pending} onClick={() => save("patch", `/appointments/${row.id}/reminder`, { outcome: "contacted" }, "Reminder saved.", result.refresh)}><SalonIcon name="check" size={16} />Contacted</button>
                    <button type="button" disabled={pending} onClick={() => save("patch", `/appointments/${row.id}/reminder`, { outcome: "no_response" }, "Reminder saved.", result.refresh)}><SalonIcon name="phone" size={16} />No response</button>
                  </div>
                </td>
              </tr>
            );
          })}
            {result.data && rows.length === 0 && <tr><td colSpan={7} className="text-center">No reminders match your filters.</td></tr>}
          </tbody>
        </DetailTable>
        <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} frontDesk pagination={result.data} onPage={setPage} label="reminders" />
      </section>
    </div>
  );
}
