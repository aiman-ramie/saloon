import "../../styles/pages/front-desk-and-customers/bookings-and-appointments.css";
import React, { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { Link } from "react-router-dom";

export const route = "/front-desk-and-customers/bookings-and-appointments";
export const category = "Front Desk & Customers";
export const title = "Bookings and Appointments";

function BookingsAndAppointments() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [staffFilter, setStaffFilter] = useState("All employees");
  const summary = [["Scheduled today","24","All appointment states"],["Confirmed","15","Not yet arrived"],["Arrived","5","Visit check-in complete"],["Cancelled","4","Not counted as visits"]];
  const bookings = [
    { id: "BK-1024", time: "10:30 AM", customer: "Ayesha Khan", mobile: "0300 1234567", service: "Haircut", employee: "Rafiq Ahmad", status: "Confirmed" },
    { id: "BK-1025", time: "11:15 AM", customer: "Bilal Shah", mobile: "0301 1234567", service: "Beard trim", employee: "Rafiq Ahmad", status: "Arrived" },
    { id: "BK-1026", time: "12:00 PM", customer: "Sara Noor", mobile: "0302 1234567", service: "Hair color", employee: "Ayesha Khan", status: "Cancelled" },
    { id: "BK-1027", time: "01:30 PM", customer: "Mitu Islam", mobile: "0303 1234567", service: "Facial", employee: "Sara Malik", status: "Confirmed" },
  ];
  const rows = useMemo(() => bookings.filter((booking) => {
    const matchesSearch = Object.values(booking).join(" ").toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All statuses" || booking.status === statusFilter;
    const matchesStaff = staffFilter === "All employees" || booking.employee === staffFilter;
    return matchesSearch && matchesStatus && matchesStaff;
  }), [bookings, search, staffFilter, statusFilter]);

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Appointments are created and managed by salon staff. Online customer booking is not enabled.</p></div><div className="heading-actions"><Link className="button button-primary" to="/front-desk-and-customers/book-a-service"><Plus size={16} /> New booking</Link></div></div>
      <section className="stats-grid booking-stats">{summary.map(([label, value, note], index) => <article className="stat-card" key={label}><div className={`stat-icon stat-icon-${index % 3}`} /><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div></article>)}</section>
      <section className="panel records-panel booking-register">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">APPOINTMENT REGISTER</span><h2>Bookings & appointments</h2><p>Booking state does not imply arrival or completed service.</p></div><Link className="text-button" to="/front-desk-and-customers/appointments-and-reminders">Manual reminders</Link></div>
        <div className="table-toolbar booking-toolbar">
          <label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search customer, phone or booking" /></label>
          <label className="booking-filter">Date <input type="date" defaultValue="2026-11-21" /></label>
          <label className="booking-filter">Status <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option><option>Confirmed</option><option>Arrived</option><option>Cancelled</option></select></label>
          <label className="booking-filter">Employee <select value={staffFilter} onChange={(event) => setStaffFilter(event.target.value)}><option>All employees</option><option>Rafiq Ahmad</option><option>Ayesha Khan</option><option>Sara Malik</option></select></label>
        </div>
        <div className="table-wrap"><table><thead><tr>{["Booking","Time","Customer / mobile","Service","Employee","Status","Actions"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>
          {rows.map((booking) => <tr key={booking.id}><td><strong>{booking.id}</strong></td><td>{booking.time}</td><td><strong>{booking.customer}</strong><br /><small>{booking.mobile}</small></td><td>{booking.service}</td><td>{booking.employee}</td><td><span className={`status-pill ${booking.status === "Confirmed" ? "status-good" : booking.status === "Arrived" ? "status-neutral" : "status-danger"}`}><span />{booking.status}</span></td><td><div className="booking-actions"><Link to="/front-desk-and-customers/appointment-actions" state={{ bookingId: booking.id }}>Actions</Link>{booking.status === "Confirmed" && <Link to="/front-desk-and-customers/walk-in-and-visit-check-in" state={{ booking: { id: booking.id, customer: booking.customer, mobile: booking.mobile, service: booking.service, employee: booking.employee, date: "2026-11-26", time: booking.time } }}>Check in</Link>}</div></td></tr>)}
          {rows.length === 0 && <tr><td className="empty-state" colSpan="7">No bookings match the selected filters.</td></tr>}
        </tbody></table></div>
        <div className="table-footer"><span>Availability validation must check service duration, staff shifts, approved leave, overlap, opening hours and closures.</span><span>Demonstration records · not live appointments</span></div>
      </section>
    </>
  );
}

export default BookingsAndAppointments;
