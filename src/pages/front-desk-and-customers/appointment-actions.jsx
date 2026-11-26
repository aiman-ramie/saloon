import "../../styles/pages/front-desk-and-customers/appointment-actions.css";
import React, { useMemo, useState } from "react";
import { CalendarDays, Check, Search, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

export const route = "/front-desk-and-customers/appointment-actions";
export const category = "Front Desk & Customers";
export const title = "Appointment Actions";

const initialAppointments = [
  { id: "BK-1024", time: "10:30 AM", customer: "Ayesha Khan", mobile: "0300 1234567", service: "Haircut", employee: "Rafiq Ahmad", status: "Confirmed" },
  { id: "BK-1025", time: "11:15 AM", customer: "Bilal Shah", mobile: "0301 1234567", service: "Beard trim", employee: "Rafiq Ahmad", status: "Arrived" },
  { id: "BK-1026", time: "12:00 PM", customer: "Sara Noor", mobile: "0302 1234567", service: "Hair color", employee: "Ayesha Khan", status: "Cancelled" },
  { id: "BK-1027", time: "01:30 PM", customer: "Mitu Islam", mobile: "0303 1234567", service: "Facial", employee: "Sara Malik", status: "Confirmed" },
];

function AppointmentActions() {
  const location = useLocation();
  const [appointments, setAppointments] = useState(initialAppointments);
  const [selectedId, setSelectedId] = useState(location.state?.bookingId || "");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [notice, setNotice] = useState("");
  const selectedAppointment = appointments.find((appointment) => appointment.id === selectedId);
  const visibleAppointments = useMemo(() => appointments.filter((appointment) => {
    const matchesText = Object.values(appointment).join(" ").toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All statuses" || appointment.status === statusFilter;
    return matchesText && matchesStatus;
  }), [appointments, search, statusFilter]);
  const confirmedCount = appointments.filter((appointment) => appointment.status === "Confirmed").length;
  const arrivedCount = appointments.filter((appointment) => appointment.status === "Arrived").length;

  function cancelAppointment() {
    if (!selectedAppointment) {
      setNotice("Select an appointment before cancelling.");
      return;
    }
    if (selectedAppointment.status !== "Confirmed") {
      setNotice("Only confirmed appointments can be cancelled from this screen.");
      return;
    }
    setAppointments((current) => current.map((appointment) => appointment.id === selectedId
      ? { ...appointment, status: "Cancelled" }
      : appointment));
    setNotice("Preview only. Appointment status changed on this screen and was not saved.");
  }

  return (
    <>
      <div className="page-heading">
        <div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Choose an appointment from the customer list to view its available actions.</p></div>
        <div className="heading-actions"><Link className="button button-primary" to="/front-desk-and-customers/book-a-service"><CalendarDays size={16} /> New booking</Link></div>
      </div>
      <section className="stats-grid appointment-action-stats">
        <article className="stat-card"><div className="stat-icon stat-icon-0" /><div className="stat-copy"><span>Appointments listed</span><strong>{appointments.length}</strong><small>Today's preview schedule</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-1" /><div className="stat-copy"><span>Confirmed</span><strong>{confirmedCount}</strong><small>May be edited or checked in</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-2" /><div className="stat-copy"><span>Arrived</span><strong>{arrivedCount}</strong><small>Visit check-in complete</small></div></article>
      </section>
      <section className="panel records-panel appointment-action-register">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">CUSTOMER APPOINTMENTS</span><h2>Select a booking</h2></div></div>
        <div className="table-toolbar">
          <label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search customer, phone or booking" /></label>
          <select aria-label="Filter appointments by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option><option>Confirmed</option><option>Arrived</option><option>Cancelled</option></select>
        </div>
        <div className="table-wrap"><table><thead><tr><th>Booking</th><th>Time</th><th>Customer / mobile</th><th>Service</th><th>Employee</th><th>Status</th><th>Actions</th></tr></thead><tbody>
          {visibleAppointments.map((appointment) => <tr key={appointment.id} className={selectedId === appointment.id ? "appointment-row-selected" : ""}>
            <td><strong>{appointment.id}</strong></td><td>{appointment.time}</td><td><strong>{appointment.customer}</strong><small className="appointment-table-subtext">{appointment.mobile}</small></td>
            <td>{appointment.service}</td><td>{appointment.employee}</td>
            <td><span className={`status-pill ${appointment.status === "Confirmed" ? "status-good" : appointment.status === "Arrived" ? "status-neutral" : "status-danger"}`}><span />{appointment.status}</span></td>
            <td><button className="appointment-manage-button" type="button" onClick={() => setSelectedId(appointment.id)}>{selectedId === appointment.id ? "Selected" : "Manage"}</button></td>
          </tr>)}
          {visibleAppointments.length === 0 && <tr><td className="empty-state" colSpan="7">No appointments match these filters.</td></tr>}
        </tbody></table></div>
      </section>
      {selectedAppointment && <section className="panel appointment-action-panel selected-appointment-panel">
        <div className="detail-banner"><div className="avatar avatar-large">{selectedAppointment.customer.split(" ").map((part) => part[0]).slice(0, 2).join("")}</div><div><span className="panel-kicker">BOOKING {selectedAppointment.id}</span><h2>{selectedAppointment.customer}</h2><p>Customer · {selectedAppointment.mobile} · 26 Nov 2026 at {selectedAppointment.time}</p></div><span className={`status-pill ${selectedAppointment.status === "Confirmed" ? "status-good" : selectedAppointment.status === "Arrived" ? "status-neutral" : "status-danger"}`}><span />{selectedAppointment.status}</span></div>
        <div className="detail-columns">
          <div><DetailItem label="Service" value={selectedAppointment.service} /><DetailItem label="Assigned employee" value={selectedAppointment.employee} /><DetailItem label="Booking date and time" value={`26 Nov 2026 · ${selectedAppointment.time}`} /></div>
          <div><DetailItem label="Booking status" value={selectedAppointment.status} /><DetailItem label="Chair" value="Assigned at check-in" /><DetailItem label="Business timezone" value="Asia/Karachi" /></div>
        </div>
        <div className="appointment-action-row">
          {selectedAppointment.status === "Confirmed" && <>
            <Link className="button button-outline" to="/front-desk-and-customers/book-a-service">Edit booking</Link>
            <Link className="button button-outline" to="/front-desk-and-customers/book-a-service">Reschedule</Link>
            <a className="button button-outline" href={`tel:${selectedAppointment.mobile.replace(/\s/g, "")}`}>Call customer</a>
            <Link className="button button-primary" to="/front-desk-and-customers/walk-in-and-visit-check-in" state={{ booking: { id: selectedAppointment.id, customer: selectedAppointment.customer, mobile: selectedAppointment.mobile, service: selectedAppointment.service, employee: selectedAppointment.employee, date: "2026-11-26", time: selectedAppointment.time } }}>Check in</Link>
            <button className="button button-danger" type="button" onClick={cancelAppointment}>Cancel appointment</button>
          </>}
          {selectedAppointment.status === "Arrived" && <Link className="button button-primary" to="/front-desk-and-customers/walk-in-details">Manage arrived visit</Link>}
          {selectedAppointment.status === "Cancelled" && <a className="button button-outline" href={`tel:${selectedAppointment.mobile.replace(/\s/g, "")}`}>Call customer</a>}
        </div>
        <div className="appointment-validation-note">Before saving or rescheduling, validate service duration, staff shift, approved leave, overlapping appointments, opening hours and closures. Reminders are recorded manually.</div>
      </section>}
      {notice && <div className="toast" role="status"><Check size={17} />{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}

function DetailItem({ label, value }) {
  return <div className="detail-item"><span>{label}</span><strong>{value}</strong></div>;
}

export default AppointmentActions;
