import "../../styles/pages/salon-settings/opening-hours.css";
import React from "react";
import { Clock3 } from "lucide-react";
import { Link } from "react-router-dom";

export const route = "/salon-settings/opening-hours";
export const category = "Salon Settings";
export const title = "Opening Hours";

const weeklyHours = [
  { day: "Monday", opens: "09:00 AM", closes: "08:00 PM", break: "01:00–02:00 PM", status: "Open" },
  { day: "Tuesday", opens: "09:00 AM", closes: "08:00 PM", break: "01:00–02:00 PM", status: "Open" },
  { day: "Wednesday", opens: "09:00 AM", closes: "08:00 PM", break: "01:00–02:00 PM", status: "Open" },
  { day: "Thursday", opens: "09:00 AM", closes: "08:00 PM", break: "01:00–02:00 PM", status: "Open" },
  { day: "Friday", opens: "09:00 AM", closes: "08:00 PM", break: "01:00–02:00 PM", status: "Open" },
  { day: "Saturday", opens: "10:00 AM", closes: "06:00 PM", break: "—", status: "Open" },
  { day: "Sunday", opens: "—", closes: "—", break: "—", status: "Closed" },
];

function OpeningHours() {
  const openDays = weeklyHours.filter((day) => day.status === "Open").length;
  const closedDays = weeklyHours.length - openDays;

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Weekly business hours used for appointment validation and salon operations.</p></div><div className="heading-actions"><Link className="button button-primary" to="/salon-settings/opening-hours-form"><Clock3 size={16} /> Edit schedule</Link></div></div>
      <section className="stats-grid opening-hours-stats">
        <article className="stat-card"><div className="stat-icon stat-icon-0" /><div className="stat-copy"><span>Open days</span><strong>{openDays}</strong><small>Weekly schedule</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-1" /><div className="stat-copy"><span>Closed days</span><strong>{closedDays}</strong><small>Bookings unavailable</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-2" /><div className="stat-copy"><span>Business timezone</span><strong>Asia/Karachi</strong><small>Used for booking times</small></div></article>
      </section>
      <section className="panel records-panel opening-hours-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">WEEKLY SCHEDULE</span><h2>Salon opening hours</h2></div></div>
        <div className="table-wrap"><table><thead><tr><th>Day</th><th>Opening time</th><th>Closing time</th><th>Break</th><th>Status</th></tr></thead><tbody>
          {weeklyHours.map((day) => <tr key={day.day}><td><strong>{day.day}</strong></td><td>{day.opens}</td><td>{day.closes}</td><td>{day.break}</td><td><span className={`status-pill ${day.status === "Open" ? "status-good" : "status-neutral"}`}><span />{day.status}</span></td></tr>)}
        </tbody></table></div>
        <div className="hours-conflict-note">Changing hours must validate existing future bookings. Resolve affected bookings before closing or shortening business hours. All times use Asia/Karachi.</div>
      </section>
    </>
  );
}

export default OpeningHours;
