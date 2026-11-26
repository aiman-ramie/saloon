import "../../styles/pages/employees-and-hr/attendance-register.css";
import React, { useMemo, useState } from "react";
import { CalendarDays, Search } from "lucide-react";
import { Link } from "react-router-dom";

export const route = "/employees-and-hr/attendance-register";
export const category = "Employees & HR";
export const title = "Attendance Register";

const records = [
  { employee: "Ayesha Khan", role: "Stylist", date: "2026-11-26", status: "Present", checkIn: "09:02 AM", checkOut: "05:10 PM" },
  { employee: "Bilal Ahmed", role: "Therapist", date: "2026-11-26", status: "Present", checkIn: "09:15 AM", checkOut: "05:00 PM" },
  { employee: "Sara Malik", role: "Nail technician", date: "2026-11-26", status: "Present", checkIn: "09:00 AM", checkOut: "04:45 PM" },
  { employee: "Omar Farooq", role: "Front desk", date: "2026-11-26", status: "Absent", checkIn: "—", checkOut: "—" },
];

function AttendanceRegister() {
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("2026-11-26");
  const [employeeFilter, setEmployeeFilter] = useState("All employees");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const visibleRecords = useMemo(() => records.filter((record) => {
    const matchesSearch = `${record.employee} ${record.role}`.toLowerCase().includes(search.toLowerCase());
    const matchesDate = record.date === date;
    const matchesEmployee = employeeFilter === "All employees" || record.employee === employeeFilter;
    const matchesStatus = statusFilter === "All statuses" || record.status === statusFilter;
    return matchesSearch && matchesDate && matchesEmployee && matchesStatus;
  }), [search, date, employeeFilter, statusFilter]);
  const presentCount = records.filter((record) => record.date === date && record.status === "Present").length;
  const absentCount = records.filter((record) => record.date === date && record.status === "Absent").length;

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Review one attendance record per employee and date, in the salon's business timezone.</p></div><div className="heading-actions"><Link className="button button-primary" to="/employees-and-hr/attendance-form"><CalendarDays size={16} /> Record attendance</Link></div></div>
      <section className="stats-grid attendance-stats">
        <article className="stat-card"><div className="stat-icon stat-icon-0" /><div className="stat-copy"><span>Present</span><strong>{presentCount}</strong><small>Selected business date</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-1" /><div className="stat-copy"><span>Absent</span><strong>{absentCount}</strong><small>Selected business date</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-2" /><div className="stat-copy"><span>Records shown</span><strong>{visibleRecords.length}</strong><small>After filters</small></div></article>
      </section>
      <section className="panel records-panel attendance-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">DAILY REGISTER</span><h2>Attendance entries</h2></div></div>
        <div className="table-toolbar">
          <label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search employee or role" /></label>
          <label className="attendance-filter"><span>Business date</span><input aria-label="Business date" type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
          <select aria-label="Filter by employee" value={employeeFilter} onChange={(event) => setEmployeeFilter(event.target.value)}><option>All employees</option>{records.map((record) => <option key={record.employee}>{record.employee}</option>)}</select>
          <select aria-label="Filter by attendance status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option><option>Present</option><option>Absent</option><option>Late</option><option>On leave</option></select>
        </div>
        <div className="table-wrap"><table><thead><tr><th>Employee</th><th>Business date</th><th>Status</th><th>Check-in</th><th>Check-out</th></tr></thead><tbody>
          {visibleRecords.map((record) => <tr key={`${record.employee}-${record.date}`}><td><strong>{record.employee}</strong><small className="table-subtext">{record.role}</small></td><td>{record.date}</td><td><span className={`status-pill ${record.status === "Present" ? "status-good" : "status-neutral"}`}><span />{record.status}</span></td><td>{record.checkIn}</td><td>{record.checkOut}</td></tr>)}
        </tbody></table></div>
        {visibleRecords.length === 0 && <p className="empty-state">No attendance entries match this date and filter combination.</p>}
        <p className="attendance-help">Duplicate employee/date entries must be resolved rather than overwritten. Update a correction through the documented attendance workflow.</p>
      </section>
    </>
  );
}

export default AttendanceRegister;
