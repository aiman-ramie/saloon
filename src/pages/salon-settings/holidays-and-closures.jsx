import "../../styles/pages/salon-settings/holidays-and-closures.css";
import React, { useMemo, useState } from "react";
import { CalendarDays, Search } from "lucide-react";
import { Link } from "react-router-dom";

export const route = "/salon-settings/holidays-and-closures";
export const category = "Salon Settings";
export const title = "Holidays and Closures";

const closures = [
  { name: "Eid al-Fitr", start: "2027-03-31", end: "2027-04-02", repeat: false, hours: "All day", status: "Scheduled" },
  { name: "Pakistan Day", start: "2027-03-23", end: "2027-03-23", repeat: true, hours: "All day", status: "Scheduled" },
  { name: "Staff training", start: "2027-02-15", end: "2027-02-15", repeat: false, hours: "Early close · 01:00 PM", status: "Scheduled" },
  { name: "Labour Day", start: "2027-05-01", end: "2027-05-01", repeat: true, hours: "All day", status: "Scheduled" },
];

function HolidaysAndClosures() {
  const [search, setSearch] = useState("");
  const [yearFilter, setYearFilter] = useState("All years");
  const visibleClosures = useMemo(() => closures.filter((closure) => {
    const matchesSearch = `${closure.name} ${closure.hours}`.toLowerCase().includes(search.toLowerCase());
    const matchesYear = yearFilter === "All years" || closure.start.startsWith(yearFilter);
    return matchesSearch && matchesYear;
  }), [search, yearFilter]);
  const yearlyCount = closures.filter((closure) => closure.repeat).length;

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Schedule full-day holidays and partial closures for the salon calendar.</p></div><div className="heading-actions"><Link className="button button-primary" to="/salon-settings/holiday-form"><CalendarDays size={16} /> Add closure</Link></div></div>
      <section className="stats-grid closure-stats">
        <article className="stat-card"><div className="stat-icon stat-icon-0" /><div className="stat-copy"><span>Scheduled closures</span><strong>{closures.length}</strong><small>Current preview list</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-1" /><div className="stat-copy"><span>Repeat yearly</span><strong>{yearlyCount}</strong><small>Recurring calendar entries</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-2" /><div className="stat-copy"><span>Booking impact</span><strong>Validate</strong><small>Review appointments before saving</small></div></article>
      </section>
      <section className="panel records-panel closure-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">CLOSURE CALENDAR</span><h2>Holidays and special hours</h2></div></div>
        <div className="table-toolbar">
          <label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search holiday or hours" /></label>
          <select aria-label="Filter closures by year" value={yearFilter} onChange={(event) => setYearFilter(event.target.value)}><option>All years</option><option value="2027">2027</option></select>
        </div>
        <div className="table-wrap"><table><thead><tr><th>Closure</th><th>Start date</th><th>End date</th><th>Repeat yearly</th><th>Hours</th><th>Status</th></tr></thead><tbody>
          {visibleClosures.map((closure) => <tr key={closure.name}><td><strong>{closure.name}</strong></td><td>{closure.start}</td><td>{closure.end}</td><td>{closure.repeat ? "Yes" : "No"}</td><td>{closure.hours}</td><td><span className="status-pill status-neutral"><span />{closure.status}</span></td></tr>)}
        </tbody></table></div>
        {visibleClosures.length === 0 && <p className="empty-state">No closures match this year and search.</p>}
        <p className="closure-conflict-note">Before saving a closure or changing opening hours, check affected future bookings and resolve conflicts. All-day closures block the full business day; partial closures block only the configured time.</p>
      </section>
    </>
  );
}

export default HolidaysAndClosures;
