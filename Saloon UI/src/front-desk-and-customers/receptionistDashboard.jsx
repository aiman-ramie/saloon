import { TABLE_PAGE_SIZE } from "../layout/tablePagination";
import DetailTable from "../layout/DetailTable.jsx";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import SalonIcon from "../layout/SalonIcon.jsx";
import FrontDeskHeader from "../layout/FrontDeskHeader.jsx";

import { useFrontDeskData } from "./frontDeskApi";
import SettingsLoad from "../salon-settings/SettingsLoad.jsx";
import SettingsPagination from "../salon-settings/SettingsPagination.jsx";

const appointmentStatuses = {
  confirmed: ["Confirmed", "blue"], checked_in: ["Arrived", "green"],
  completed: ["Completed", "green"], cancelled: ["Cancelled", "red"],
  in_service: ["In service", "blue"],
  left_without_service: ["Left without service", "neutral"],
};

function appointmentTime(value) {
  const time = value?.slice(11, 16);
  if (!time) return "—";
  const [hour, minute] = time.split(":").map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
}

export default function DashboardPage() {
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [employee, setEmployee] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const result = useFrontDeskData("/front-desk/dashboard", {
    page, per_page: TABLE_PAGE_SIZE, search: search.trim(), date, employee_id: employee, status,
  });
  const staffOptions = useFrontDeskData("/front-desk/form-options", { include_inactive_staff: 1 });
  const staff = staffOptions.data?.employees ?? [];
  const staffName = staff.find(({ id }) => String(id) === employee)?.name ?? "All";
  const data = result.data ?? (result.loading ? result.previousData : undefined);
  const metrics = data?.metrics;
  const rows = data?.appointments?.data ?? [];
  const offset = (data?.appointments?.from ?? 1) - 1;
  const chairs = data?.chairs ?? [];
  const netCollections = metrics
    ? new Intl.NumberFormat("en-PK", { style: "currency", currency: data.currency, currencyDisplay: "code" }).format(Number(metrics.net_collections))
    : "—";

  function updateSearch(value) {
    setSearch(value);
    setPage(1);
  }

  return (
    <div className="fd-dashboard receptionist-dashboard-page">
      <FrontDeskHeader title="Receptionist dashboard" leadingShortcut={
        <>
          <label className="fd-control fd-select fd-date">
            <SalonIcon name="calendar" />
            <span>{date || "Today"}</span>
            <SalonIcon name="down" size={17} />
            <input type="date" aria-label="Dashboard date" value={date}
              onChange={(event) => { setDate(event.target.value); setPage(1); }}
              onClick={(event) => event.currentTarget.showPicker?.()} />
          </label>
          {date && <button className="fd-control" type="button" onClick={() => { setDate(""); setPage(1); }}>Today</button>}
        </>
      } />
      <SettingsLoad compact result={staffOptions} />

      <div className="fd-metrics">
        <article className="fd-card fd-metric">
          <span className="fd-metric-icon"><SalonIcon name="calendar" size={42} /></span>
          <div><h2>Appointments</h2><strong>{metrics?.appointments ?? "—"}</strong></div>
        </article>
        <article className="fd-card fd-metric">
          <span className="fd-metric-icon"><SalonIcon name="chair" size={42} /></span>
          <div><h2>Free chairs</h2><strong>{metrics?.free_chairs ?? "—"}</strong></div>
        </article>
        <article className="fd-card fd-metric">
          <span className="fd-metric-icon"><SalonIcon name="check" size={42} /></span>
          <div><h2>Ticket Done</h2><strong>{metrics?.tickets_done ?? "—"}</strong></div>
        </article>
        <article className="fd-card fd-metric">
          <span className="fd-metric-icon"><SalonIcon name="coins" size={42} /></span>
          <div><h2>Net collections</h2><strong>{netCollections}</strong></div>
        </article>
      </div>

      <div className="fd-board">
        <section className="fd-card fd-appointments" id="today-appointments" aria-labelledby="fd-appointments-title">
          <header className="fd-card-heading fd-table-section-heading">
            <div className="fd-table-heading-group">
              <h2 className="fd-table-heading" id="fd-appointments-title">{date ? "Appointments" : "Today’s appointments"}</h2>
            </div>
          </header>
          <DetailTable title="Appointments" result={result} wrapClassName="fd-table-wrap table-responsive" className="table align-middle mb-0 fd-table"
            toolbar={(downloadControls) => (
              <div className="fd-toolbar fd-dashboard-table-toolbar fd-table-toolbar">
                <div className="fd-dashboard-table-filters">
                  <label className="fd-control fd-select">
                    <span>Staff: {staffName}</span>
                    <SalonIcon name="down" size={20} />
                    <select aria-label="Filter by staff" value={employee} disabled={staffOptions.loading || Boolean(staffOptions.error)}
                      onChange={(event) => { setEmployee(event.target.value); setPage(1); }}>
                      <option value="">All staff</option>
                      {staff.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                    </select>
                  </label>
                  <label className="fd-control fd-select">
                    <span>Status: {appointmentStatuses[status]?.[0] ?? "All"}</span>
                    <SalonIcon name="down" size={20} />
                    <select aria-label="Filter by status" value={status}
                      onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
                      <option value="">All statuses</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="checked_in">Arrived</option>
                      <option value="in_service">In service</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="left_without_service">Left without service</option>
                    </select>
                  </label>
                  <Link className="fd-text-action" to="/front-desk-and-customers/bookings-and-appointments">
                    View appointments <SalonIcon name="arrow" size={27} />
                  </Link>
                </div>
                <div className="fd-table-search-tools">
                  <label className="fd-control fd-search" htmlFor="dashboard-appointment-search">
                    <SalonIcon name="search" />
                    <input id="dashboard-appointment-search" name="appointmentSearch" type="search" maxLength={120} aria-label="Search appointments"
                      placeholder="Search appointments..." value={search}
                      onChange={(event) => updateSearch(event.target.value)} />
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
                <th scope="col">Staff name</th>
                <th scope="col">Time</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => {
                const displayStatus = row.visit_status === "in_service" && row.ticket_status === "open" ? "in_service"
                  : row.visit_status === "left_without_service" ? "left_without_service" : row.status;
                const [label, color] = appointmentStatuses[displayStatus] ?? [displayStatus, "neutral"];
                return (
                  <tr key={row.id}>
                    <td>{offset + index + 1}</td><td>{row.customer_name}</td><td>{row.mobile}</td>
                    <td>{row.employee_name}</td><td>{appointmentTime(row.starts_at)}</td>
                    <td><span className={`fd-badge fd-${color}`}>{label}</span></td>
                  </tr>
                );
              })}
              {data && !rows.length && <tr><td colSpan={6} className="text-center">No appointments match your filters.</td></tr>}
            </tbody>
          </DetailTable>
          <SettingsPagination loading={result.loading || result.refreshing || result.searching || result.filtering} frontDesk pagination={data?.appointments} onPage={setPage} label="appointments" />
        </section>

        <section className="fd-card fd-floor fd-dashboard-floor" id="live-floor" aria-labelledby="fd-floor-title">
          <header className="fd-floor-banner">
            <div className="fd-floor-banner-title">
              <span className="fd-floor-banner-icon"><SalonIcon name="chair" size={24} /></span>
              <h2 id="fd-floor-title">Live floor</h2>
              <Link className="fd-floor-link" to="/front-desk-and-customers/chairs-and-live-floor"
                aria-label="Open live floor" title="Open live floor"><SalonIcon name="arrow" size={20} /></Link>
            </div>
            <dl className="fd-floor-counts">
              <div><dt>Available</dt><dd>{metrics?.free_chairs ?? "—"}</dd></div>
              <div><dt>In service</dt><dd>{data ? chairs.length - metrics.free_chairs : "—"}</dd></div>
            </dl>
          </header>
          <ul className="fd-floor-list">
            {chairs.map((chair) => {
              const inService = chair.live_state === "in_service";
              return (
                <li className="fd-floor-chair" key={chair.id}>
                  <span className="fd-floor-chair-icon"><SalonIcon name="chair" size={22} /></span>
                  <div className="fd-floor-chair-details">
                    <h3>{chair.name}</h3>
                    {inService && chair.customer_name && <small>{chair.customer_name}</small>}
                  </div>
                  <span className={`fd-floor-state${inService ? " is-busy" : ""}`}>{inService ? "In service" : "Free"}</span>
                </li>
              );
            })}
            {data && !chairs.length && <li className="fd-floor-empty">No active chairs.</li>}
          </ul>
        </section>
      </div>

    </div>
  );
}
