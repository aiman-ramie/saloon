import "../../styles/pages/front-desk-and-customers/receptionist-dashboard.css";
import React, { useState } from "react";
import { CalendarDays, CircleDollarSign, Search, Scissors, Ticket } from "lucide-react";
import { Link } from "react-router-dom";

export const route = "/front-desk-and-customers/receptionist-dashboard";
export const category = "Front Desk & Customers";
export const title = "Receptionist Dashboard";

function ReceptionistDashboard() {
  const [search, setSearch] = useState("");
  const stats = [["Today's bookings","24","Business date"],["Ticket Done","32","Completed tickets"],["Free chairs","3","Matches active floor tiles"],["Collections Today","PKR 68,500","Payments less full refunds"]];
  const rows = [
    ["10:00 AM","Ayesha Khan","Haircut","Rafiq Ahmad","Confirmed"],
    ["11:30 AM","Bilal Ahmed","Beard trim","Rafiq Ahmad","Arrived"],
    ["12:30 PM","Sara Malik","Hair color","Ayesha Khan","In service"],
  ].filter((row) => row.join(" ").toLowerCase().includes(search.toLowerCase()));
  const chairs = [
    ["Chair 1","Free"],["Chair 2","In service"],["Chair 3","In service"],["Chair 4","Booked"],
    ["Chair 5","In service"],["Chair 6","In service"],["Chair 7","Free"],["Chair 8","Free"],
  ];
  const collectionBars = [["9A",18],["10A",34],["11A",50],["12P",41],["1P",73],["2P",58],["3P",82]];

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Live front desk snapshot for the selected salon business date.</p></div><label className="dashboard-date">Business date <input type="date" defaultValue="2026-11-21" /></label></div>
      <section className="stats-grid dashboard-stats">
        {stats.map(([label, value, note], index) => { const Icon = [CalendarDays, Ticket, Scissors, CircleDollarSign][index]; return <StatCard key={label} icon={<Icon size={20} />} label={label} value={value} note={note} />; })}
      </section>
      <section className="content-grid dashboard-content-grid">
        <section className="panel records-panel dashboard-appointments">
          <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">APPOINTMENTS</span><h2>Today's schedule</h2><p>Bookings are separate from arrivals and active visits.</p></div><Link className="text-button" to="/front-desk-and-customers/bookings-and-appointments">View appointments</Link></div>
          <div className="table-toolbar"><label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search customer, service or staff" /></label><span className="report-table-note">Demonstration records</span></div>
          <div className="table-wrap"><table><thead><tr>{["Time","Customer","Service","Employee","Status"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>
            {rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{index === 4 ? <span className={`status-pill ${cell === "In service" ? "status-good" : cell === "Arrived" ? "status-neutral" : "status-warning"}`}><span />{cell}</span> : cell}</td>)}</tr>)}
            {rows.length === 0 && <tr><td className="empty-state" colSpan="5">No appointments match this search.</td></tr>}
          </tbody></table></div>
        </section>
        <aside className="panel dashboard-floor">
          <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">CHAIRS · LIVE FLOOR</span><h2>Chair availability</h2></div><span className="live-tag"><span /> Synced</span></div>
          <div className="chair-grid">{chairs.map(([chair, status]) => <Link className={`chair-card ${status === "Free" ? "chair-0" : ""}`} key={chair} to="/front-desk-and-customers/chairs-and-live-floor"><span className="chair-symbol"><Scissors size={15} /></span><span><strong>{chair}</strong><small>{status}</small></span></Link>)}</div>
          <div className="dashboard-floor-footer"><span>Free chair count matches the available tiles.</span><Link className="text-button" to="/front-desk-and-customers/chairs-and-live-floor">Open floor</Link></div>
        </aside>
      </section>
      <section className="panel dashboard-collections">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">COLLECTIONS TODAY</span><h2>Successful collections by hour</h2><p>Chart and KPI share the selected business date and net out full refunds.</p></div><span className="status-pill status-neutral">PKR · demonstration data</span></div>
        <div className="chart-bars">{collectionBars.map(([label, value]) => <div className="chart-column" key={label}><span style={{ height: `${value}%` }} /><small>{label}</small></div>)}</div>
        <div className="chart-legend"><span /> Net successful collections <b>PKR 68,500</b></div>
      </section>
    </>
  );
}

function StatCard({ icon, label, value, note }) {
  return <article className="stat-card"><div className="stat-icon">{icon}</div><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div></article>;
}

export default ReceptionistDashboard;
