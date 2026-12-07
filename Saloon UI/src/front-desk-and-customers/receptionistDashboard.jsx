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

const summaryStatuses = [
  { key: "confirmed", label: "Booked", icon: "calendar", color: "blue" },
  { key: "checked_in", label: "Arrived", icon: "check", color: "green" },
  { key: "completed", label: "Completed", icon: "check", color: "green" },
  { key: "cancelled", label: "Cancelled", icon: "close", color: "red" },
];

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
  const floorResult = useFrontDeskData("/front-desk/live-floor", { page: 1, per_page: 3 });
  const staff = staffOptions.data?.employees ?? [];
  const staffName = staff.find(({ id }) => String(id) === employee)?.name ?? "All";
  const data = result.data ?? (result.loading ? result.previousData : undefined);
  const floorData = floorResult.data ?? (floorResult.loading ? floorResult.previousData : undefined);
  const metrics = data?.metrics;
  const rows = data?.appointments?.data ?? [];
  const offset = (data?.appointments?.from ?? 1) - 1;
  const chairs = data?.chairs ?? [];
  const upcoming = floorData?.upcoming_reservations?.data ?? [];
  const visibleStatusCounts = new Map();
  rows.forEach(({ status: rowStatus }) => {
    visibleStatusCounts.set(rowStatus, (visibleStatusCounts.get(rowStatus) ?? 0) + 1);
  });
  const dateLabel = date
    ? new Intl.DateTimeFormat(undefined, { weekday: "short", day: "2-digit", month: "short", year: "numeric" }).format(new Date(`${date}T00:00:00`))
    : new Intl.DateTimeFormat(undefined, { weekday: "short", day: "2-digit", month: "short", year: "numeric" }).format(new Date());
  const netCollections = metrics
    ? new Intl.NumberFormat("en-PK", { style: "currency", currency: data.currency, currencyDisplay: "code" }).format(Number(metrics.net_collections))
    : "—";

  function updateSearch(value) {
    setSearch(value);
    setPage(1);
  }

  return (
    <div className="fd-dashboard receptionist-dashboard-page">
      <FrontDeskHeader title="Receptionist Dashboard" leadingShortcut={
        <label className="fd-control fd-select fd-date">
          <SalonIcon name="calendar" />
          <span>{date ? dateLabel : `Today, ${dateLabel}`}</span>
          <SalonIcon name="down" size={17} />
          <input type="date" aria-label="Dashboard date" value={date}
            onChange={(event) => { setDate(event.target.value); setPage(1); }}
            onClick={(event) => event.currentTarget.showPicker?.()} />
        </label>
      } />
      <SettingsLoad compact result={staffOptions} />
      <SettingsLoad compact result={floorResult} />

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
          <div><h2>Tickets Done</h2><strong>{metrics?.tickets_done ?? "—"}</strong></div>
        </article>
        <article className="fd-card fd-metric">
          <span className="fd-metric-icon"><SalonIcon name="coins" size={42} /></span>
          <div><h2>Net collections</h2><strong>{netCollections}</strong></div>
        </article>
      </div>

      <div className="fd-board">
<<<<<<< HEAD
        <section className="fd-card fd-appointments" id="today-appointments" aria-labelledby="fd-appointments-title">
          <header className="fd-card-heading fd-table-section-heading">
            <div className="fd-table-heading-group">
              <h2 className="fd-table-heading" id="fd-appointments-title">{date ? "Appointments" : "Today’s appointments"}</h2>
            </div>
          </header>
          <DetailTable title="Appointments" result={result} wrapClassName="fd-table-wrap table-responsive" className="table align-middle mb-0 fd-table"
            toolbar={(downloadControls) => (
              <div className="fd-toolbar fd-dashboard-table-toolbar fd-table-toolbar">
=======
        <div className="fd-dashboard-main">
          <section className="fd-card fd-appointments" id="today-appointments" aria-labelledby="fd-appointments-title">
            <DetailTable title="Appointments" result={result} wrapClassName="fd-table-wrap table-responsive" className="table align-middle mb-0 fd-table"
            toolbar={(downloadControls) => (
              <div className="fd-toolbar fd-dashboard-table-toolbar">
                <div className="fd-table-heading-group">
                  <h2 className="fd-table-heading" id="fd-appointments-title">{date ? "Appointments" : "Today’s Appointments"}</h2>
                  <span className="fd-dashboard-total">{metrics?.appointments ?? "—"} total</span>
                </div>
>>>>>>> origin/new-updated-and-file-design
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

          <section className="fd-card fd-dashboard-summary" aria-labelledby="fd-summary-title">
            <div className="fd-dashboard-card-heading">
              <div>
                <h2 id="fd-summary-title">Today’s Summary</h2>
                <p>Appointment status on this page</p>
              </div>
              <SalonIcon name="chart" size={21} />
            </div>
            <div className="fd-summary-grid">
              {summaryStatuses.map(({ key, label, icon, color }) => (
                <article className="fd-summary-stat" key={key}>
                  <span className={`fd-summary-stat-icon fd-${color}`}><SalonIcon name={icon} /></span>
                  <strong>{data ? visibleStatusCounts.get(key) ?? 0 : "—"}</strong>
                  <span>{label}</span>
                </article>
              ))}
            </div>
          </section>
        </div>

        <div className="fd-dashboard-side">
          <section className="fd-card fd-floor fd-dashboard-floor" id="live-floor" aria-labelledby="fd-floor-title">
            <header className="fd-floor-banner">
              <div className="fd-floor-banner-title">
                <span className="fd-floor-banner-icon"><SalonIcon name="chair" size={24} /></span>
                <div>
                  <span className="fd-floor-eyebrow">Salon operations</span>
                  <h2 id="fd-floor-title">Live Floor</h2>
                </div>
                <Link className="fd-floor-link" to="/front-desk-and-customers/chairs-and-live-floor"
                  aria-label="View floor" title="View floor"><span>View Floor</span><SalonIcon name="arrow" size={18} /></Link>
              </div>
              <dl className="fd-floor-counts">
                <div><dt>Available</dt><dd>{metrics?.free_chairs ?? "—"}</dd></div>
                <div><dt>In service</dt><dd>{data ? chairs.filter(({ live_state }) => live_state === "in_service").length : "—"}</dd></div>
              </dl>
            </header>
          </section>

          <section className="fd-card fd-dashboard-upcoming" aria-labelledby="fd-upcoming-title">
            <header className="fd-dashboard-card-heading">
              <div className="fd-dashboard-upcoming-title">
                <SalonIcon name="calendar" size={20} />
                <h2 id="fd-upcoming-title">Upcoming Appointments</h2>
              </div>
              <Link className="fd-text-action" to="/front-desk-and-customers/bookings-and-appointments">
                View All <SalonIcon name="arrow" size={18} />
              </Link>
            </header>
            <div className="fd-upcoming-list">
              {upcoming.map((appointment) => (
                <article className="fd-upcoming-row" key={appointment.id}>
                  <time>{appointmentTime(appointment.starts_at)}</time>
                  <div className="fd-upcoming-details">
                    <strong>{appointment.customer_name}</strong>
                    <span>{appointment.services?.map(({ name }) => name).join(", ") || "Appointment"}</span>
                  </div>
                  <span className="fd-upcoming-staff"><SalonIcon name="user" size={15} />{appointment.employee_name}</span>
                </article>
              ))}
              {floorData && !upcoming.length && <p className="fd-upcoming-empty">No upcoming appointments.</p>}
            </div>
          </section>
        </div>
      </div>

    </div>
  );
}
