import { TABLE_PAGE_SIZE } from "../../components/tablePagination";
import DetailTable from "../../components/DetailTable.jsx";
import { useFrontDeskData, useFrontDeskSave } from "./frontDeskApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import SettingsPagination from "../../components/SettingsPagination.jsx";
import { confirmAction } from "../../components/feedback.js";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";

const statuses = { confirmed: ["Confirmed", "blue"], checked_in: ["Arrived", "green"],
  cancelled: ["Cancelled", "red"], completed: ["Completed", "green"],
  in_service: ["In service", "blue"], left_without_service: ["Left without service", "neutral"] };

export default function AppointmentsPage() {
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [employee, setEmployee] = useState("");
  const [status, setStatus] = useState("");
  const [requestedPage, setPage] = useState(1);
  const result = useFrontDeskData("/appointments", {
    page: requestedPage, per_page: TABLE_PAGE_SIZE, search: search.trim(), date, employee_id: employee, status,
  });
  const staffOptions = useFrontDeskData("/front-desk/form-options", { include_inactive_staff: 1 });
  const staff = staffOptions.data?.employees ?? [];
  const staffName = staff.find(({ id }) => String(id) === employee)?.name ?? "All";
  const statusLabel = statuses[status]?.[0] ?? "All";
  const { save, pending } = useFrontDeskSave();
  const rows = result.data?.data ?? [];
  const offset = (result.data?.from ?? 1) - 1;

  async function changeBooking(row, action) {
    if (action === "cancel" && !await confirmAction({ title: "Cancel booking?", confirmLabel: "Cancel booking" })) return;
    await save("post", `/appointments/${row.id}/${action}`, {}, action === "cancel" ? "Booking cancelled." : "Customer checked in.", result.refresh);
  }

  async function markLeft(event, visitId) {
    event.currentTarget.closest("[popover]")?.hidePopover();
    if (!await confirmAction({ title: "Left without service?", message: "This will close the visit.", confirmLabel: "Mark as left" })) return;
    await save("post", `/visits/${visitId}/left-without-service`, {}, "Visit closed without service.", result.refresh);
  }

  function updateSearch(value) {
    setSearch(value);
    setPage(1);
  }

  function updateFilter(setFilter, value) {
    setFilter(value);
    setPage(1);
  }

  return (
    <div className="fd-dashboard appointment-page">
      <FrontDeskHeader title="Bookings & Appointments" />
      <section className="fd-card appointment-register" aria-labelledby="appointment-register-title">
        <header className="fd-card-heading fd-table-section-heading">
          <h2 className="fd-table-heading" id="appointment-register-title">Appointment register</h2>
        </header>
        <DetailTable title="Appointment register" result={result}
          wrapClassName="table-responsive appointment-table-wrap" className="table align-middle mb-0 fd-table appointment-table"
          toolbar={(downloadControls) => (
            <div className="fd-toolbar fd-table-toolbar">
              <label className="fd-control fd-select fd-date">
                <SalonIcon name="calendar" />
                <span>Date: {date || "All"}</span>
                <SalonIcon name="down" size={17} />
                <input type="date" aria-label="Filter by appointment date" value={date}
                  onChange={(event) => updateFilter(setDate, event.target.value)}
                  onClick={(event) => { if (event.currentTarget.showPicker) event.currentTarget.showPicker(); }} />
              </label>
              {date && <button className="fd-control fd-icon-control" type="button" aria-label="Clear date filter"
                onClick={() => updateFilter(setDate, "")}><SalonIcon name="close" size={17} /></button>}
              <label className="fd-control fd-select">
                <span>Staff: {staffName}</span>
                <SalonIcon name="down" size={17} />
                <select aria-label="Filter by staff" value={employee} disabled={staffOptions.loading}
                  onChange={(event) => updateFilter(setEmployee, event.target.value)}>
                  <option value="">All staff</option>
                  {staff.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
              </label>
              <label className="fd-control fd-select">
                <span>Status: {statusLabel}</span>
                <SalonIcon name="down" size={17} />
                <select aria-label="Filter by status" value={status}
                  onChange={(event) => updateFilter(setStatus, event.target.value)}>
                  <option value="">All statuses</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="checked_in">Arrived</option>
                  <option value="in_service">In service</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="left_without_service">Left without service</option>
                </select>
              </label>
              {staffOptions.error && <SettingsLoad compact result={staffOptions} />}
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search">
                  <SalonIcon name="search" />
                  <input id="appointment-register-search" name="appointmentSearch" type="search" aria-label="Search appointments"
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
              <th scope="col">Services</th>
              <th scope="col">Staff name</th>
              <th scope="col">Time</th>
              <th scope="col">Duration</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const openTicket = row.visit_status === "in_service" && row.ticket_status === "open" && row.ticket_id;
              const displayStatus = openTicket ? "in_service"
                : row.visit_status === "left_without_service" ? "left_without_service" : row.status;
              const [label, color] = statuses[displayStatus] ?? [displayStatus, "neutral"];
              return (
                <tr key={row.id}>
                  <td>{offset + index + 1}</td>
                  <td>{row.customer_name}</td>
                  <td>{row.mobile}</td>
                  <td>{row.services.map((service) => service.name).join(", ") || "—"}</td>
                  <td>{row.employee_name}</td>
                  <td>{row.starts_at?.replace("T", " ").slice(0, 16)}</td>
                  <td>{row.duration_minutes ?? 0} min</td>
                  <td><span className={`fd-badge fd-${color}`}>{label}</span></td>
                  <td>
                    <button className="appointment-row-action" type="button"
                      aria-label={`Actions for ${row.customer_name}`} popovertarget={`appointment-actions-${row.id}`}
                      onClick={(event) => {
                        const bounds = event.currentTarget.getBoundingClientRect();
                        const menu = document.getElementById(`appointment-actions-${row.id}`);
                        menu.style.setProperty("--action-right", `${window.innerWidth - bounds.right}px`);
                        const arrivedActions = row.status === "checked_in" && row.visit_id
                          ? row.visit_status === "waiting" ? 3 : 1
                          : 0;
                        const actionCount = row.status === "confirmed" ? 5 : 1 + arrivedActions + (openTicket ? 2 : 0);
                        const menuHeight = actionCount * 34 + 12;
                        const top = bounds.bottom + 4 + menuHeight <= window.innerHeight
                          ? bounds.bottom + 4
                          : Math.max(4, bounds.top - menuHeight - 4);
                        menu.style.setProperty("--action-top", `${top}px`);
                      }}>
                      •••
                    </button>
                    <div className="appointment-row-actions" id={`appointment-actions-${row.id}`} popover="auto">
                      {openTicket && <>
                        <Link to={`/front-desk-and-customers/service-ticket-and-checkout?ticket=${row.ticket_id}`}>
                          <SalonIcon name="ticket" size={16} />Open ticket
                        </Link>
                        <Link to={`/front-desk-and-customers/checkout-form?ticket=${row.ticket_id}`}>
                          <SalonIcon name="wallet" size={16} />Checkout
                        </Link>
                      </>}
                      {row.status === "checked_in" && row.visit_id && (
                        <>
                          {row.visit_status === "waiting" && (
                            <Link to={`/front-desk-and-customers/assign-services-and-chair?visit=${row.visit_id}`}>
                              <SalonIcon name="chair" size={16} />Assign service
                            </Link>
                          )}
                          <Link to={`/front-desk-and-customers/walk-in-details?visit=${row.visit_id}`}>
                            <SalonIcon name="eye" size={16} />View visit
                          </Link>
                          {row.visit_status === "waiting" && (
                            <button className="fd-queue-leave" type="button" disabled={pending}
                              onClick={(event) => markLeft(event, row.visit_id)}>
                              <SalonIcon name="logout" size={16} />Left without service
                            </button>
                          )}
                        </>
                      )}
                      <Link to={`/front-desk-and-customers/customer-history/${row.customer_id}`}>
                        <SalonIcon name="user" size={16} />History
                      </Link>
                      {row.status === "confirmed" && (
                        <>
                          <Link to={`/front-desk-and-customers/book-a-service?appointment=${row.id}`}><SalonIcon name="edit" size={16} />Reschedule</Link>
                          <button type="button" disabled={pending} onClick={() => changeBooking(row, "check-in")}><SalonIcon name="check" size={16} />Check in</button>
                          <Link to={`/front-desk-and-customers/appointments-and-reminders?appointment=${row.id}`}><SalonIcon name="bell" size={16} />Log reminder</Link>
                          <button type="button" disabled={pending} onClick={() => changeBooking(row, "cancel")}><SalonIcon name="close" size={16} />Cancel</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {result.data && rows.length === 0 && <tr><td colSpan={9} className="text-center">No appointments match your filters.</td></tr>}
          </tbody>
        </DetailTable>

        <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} frontDesk pagination={result.data} onPage={setPage} label="appointments" />
      </section>

    </div>
  );
}
