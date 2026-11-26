import "../../styles/pages/front-desk-and-customers/appointments-and-reminders.css";
import React, { useMemo, useState } from "react";
import { CalendarClock, Check, Phone, Search, X } from "lucide-react";

export const route = "/front-desk-and-customers/appointments-and-reminders";
export const category = "Front Desk & Customers";
export const title = "Appointments and Reminders";

const initialAppointments = [
  { id: "BK-1041", time: "09:30 AM", customer: "Ayesha Khan", phone: "+923001234567", service: "Signature haircut", stylist: "Sara Malik", reminder: "Due" },
  { id: "BK-1042", time: "10:00 AM", customer: "Bilal Ahmed", phone: "+923011234567", service: "Hair coloring", stylist: "Ayesha Khan", reminder: "Due" },
  { id: "BK-1043", time: "11:30 AM", customer: "Hina Abbas", phone: "+923211234567", service: "Manicure & spa", stylist: "Sara Malik", reminder: "Contacted" },
  { id: "BK-1044", time: "01:00 PM", customer: "Omar Farooq", phone: "+923331234567", service: "Deep conditioning", stylist: "Bilal Ahmed", reminder: "Not due" },
];

function AppointmentsAndReminders() {
  const [appointments, setAppointments] = useState(initialAppointments);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All reminders");
  const [selectedId, setSelectedId] = useState("");
  const [method, setMethod] = useState("Phone call");
  const [outcome, setOutcome] = useState("");
  const [note, setNote] = useState("");
  const [notice, setNotice] = useState("");
  const selectedAppointment = appointments.find((appointment) => appointment.id === selectedId);
  const visibleAppointments = useMemo(() => appointments.filter((appointment) => {
    const matchesSearch = Object.values(appointment).join(" ").toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All reminders" || appointment.reminder === statusFilter;
    return matchesSearch && matchesStatus;
  }), [appointments, search, statusFilter]);
  const dueCount = appointments.filter((appointment) => appointment.reminder === "Due").length;
  const contactedCount = appointments.filter((appointment) => appointment.reminder === "Contacted").length;

  function recordReminder(event) {
    event.preventDefault();
    if (!selectedAppointment) {
      setNotice("Select a booking before recording a reminder.");
      return;
    }
    setAppointments((current) => current.map((appointment) => appointment.id === selectedId
      ? {
          ...appointment,
          reminder: "Contacted",
          reminderOutcome: outcome,
          contactMethod: method,
          contactedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          reminderNote: note,
        }
      : appointment));
    setNotice(`Preview only. ${method} reminder outcome was not saved to a backend.`);
    setSelectedId("");
    setOutcome("");
    setNote("");
  }

  return (
    <>
      <div className="page-heading">
        <div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Manually contact customers about upcoming appointments and record the outcome.</p></div>
      </div>
      <div className="reminder-policy"><CalendarClock size={17} /><span><strong>Manual reminders only.</strong> SalonOS does not send automated SMS, WhatsApp, email, or campaign messages.</span></div>
      <section className="stats-grid">
        <article className="stat-card"><div className="stat-icon stat-icon-0" /><div className="stat-copy"><span>Upcoming bookings</span><strong>{appointments.length}</strong><small>Today's schedule</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-1" /><div className="stat-copy"><span>Reminders due</span><strong>{dueCount}</strong><small>Requires staff action</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-2" /><div className="stat-copy"><span>Contacted</span><strong>{contactedCount}</strong><small>Outcome recorded</small></div></article>
      </section>
      <section className="panel records-panel reminder-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">TODAY'S BOOKINGS</span><h2>Appointment reminder queue</h2></div></div>
        <div className="table-toolbar">
          <label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search customer or booking" /></label>
          <select aria-label="Reminder status filter" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option>All reminders</option><option>Due</option><option>Contacted</option><option>Not due</option>
          </select>
        </div>
        <div className="table-wrap"><table><thead><tr><th>Booking</th><th>Time</th><th>Customer</th><th>Service · employee</th><th>Reminder</th><th>Actions</th></tr></thead>
          <tbody>{visibleAppointments.map((appointment) => <tr key={appointment.id}>
            <td><strong>{appointment.id}</strong></td><td>{appointment.time}</td><td><strong>{appointment.customer}</strong><small className="table-subtext">{appointment.phone}</small></td>
            <td>{appointment.service}<small className="table-subtext">{appointment.stylist}</small></td>
            <td><span className={`status-pill ${appointment.reminder === "Due" ? "status-warning" : appointment.reminder === "Contacted" ? "status-good" : "status-neutral"}`}><span />{appointment.reminder}</span>{appointment.reminderOutcome && <small className="table-subtext">{appointment.reminderOutcome} · {appointment.contactedAt}</small>}{appointment.reminderNote && <small className="table-subtext">{appointment.reminderNote}</small>}</td>
            <td><div className="reminder-actions"><a className="button button-outline button-small" href={`tel:${appointment.phone}`} aria-label={`Call ${appointment.customer}`}><Phone size={14} /> Call</a><button className="button button-primary button-small" type="button" onClick={() => { setSelectedId(appointment.id); setOutcome(""); }} disabled={appointment.reminder === "Not due"}>Log outcome</button></div></td>
          </tr>)}</tbody>
        </table></div>
        {visibleAppointments.length === 0 && <p className="empty-state">No appointments match these filters.</p>}
      </section>
      {selectedAppointment && <section className="panel reminder-form-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">MANUAL CONTACT LOG</span><h2>{selectedAppointment.customer} · {selectedAppointment.id}</h2></div><button className="icon-button" type="button" aria-label="Close reminder form" onClick={() => setSelectedId("")}><X size={16} /></button></div>
        <form onSubmit={recordReminder}>
          <div className="form-grid">
            <label className="form-field"><span>Contact method<b> *</b></span><select value={method} onChange={(event) => setMethod(event.target.value)}><option>Phone call</option><option>In-person</option></select></label>
            <label className="form-field"><span>Outcome<b> *</b></span><select required value={outcome} onChange={(event) => setOutcome(event.target.value)}><option value="">Select outcome</option><option>Reached customer</option><option>No answer</option><option>Customer requested reschedule</option></select></label>
            <label className="form-field form-field-wide"><span>Staff note</span><textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Optional reminder note" /></label>
          </div>
          <div className="form-footer"><span>Recording this form is preview-only.</span><div><button className="button button-primary" type="submit"><Check size={16} /> Record reminder</button></div></div>
        </form>
      </section>}
      {notice && <div className="toast" role="status"><Check size={16} />{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}

export default AppointmentsAndReminders;
