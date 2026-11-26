import "../../styles/pages/finance-and-reports/service-and-employee-reports.css";
import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";

export const route = "/finance-and-reports/service-and-employee-reports";
export const category = "Finance & Reports";
export const title = "Service and Employee Reports";

function ServiceAndEmployeeReports() {
  const [search, setSearch] = useState("");
  const rows = [
    ["Ayesha Khan","Stylist","18","PKR 42,500"],
    ["Rafiq Ahmad","Barber","16","PKR 38,200"],
    ["Sara Malik","Nail technician","12","PKR 31,800"],
    ["Mitu Islam","Therapist","9","PKR 24,100"],
  ];
  const filteredRows = useMemo(() => rows.filter((row) => row.join(" ").toLowerCase().includes(search.toLowerCase())), [rows, search]);
  const stats = [["Completed services","55","Completed service lines in period"],["Employees included","4","All matching team members"],["Date scope","This month","Salon business timezone"]];

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Compare completed service lines by employee using a shared date and staff filter.</p></div></div>
      <section className="report-filters panel">
        <label className="form-field"><span>From</span><input type="date" /></label>
        <label className="form-field"><span>To</span><input type="date" /></label>
        <label className="form-field"><span>Employee</span><select defaultValue="all"><option value="all">All employees</option><option>Ayesha Khan</option><option>Rafiq Ahmad</option><option>Sara Malik</option></select></label>
      </section>
      <section className="stats-grid report-stats">
        {stats.map(([label, value, note], index) => <article className="stat-card" key={label}><div className={`stat-icon stat-icon-${index}`} /><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div></article>)}
      </section>
      <section className="content-grid service-report-grid">
        <div className="panel records-panel">
          <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">EMPLOYEE PERFORMANCE</span><h2>Completed services by employee</h2><p>A ticket with multiple services contributes each completed service line once.</p></div></div>
          <div className="table-toolbar"><label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search employee or role" /></label><span className="report-table-note">Demonstration values</span></div>
          <div className="table-wrap"><table><thead><tr>{["Employee","Role","Completed services","Attributed collections"].map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>
            {filteredRows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{index === 2 ? <strong>{cell}</strong> : cell}</td>)}</tr>)}
            {filteredRows.length === 0 && <tr><td className="empty-state" colSpan="4">No employees match this report.</td></tr>}
          </tbody></table></div>
        </div>
        <aside className="panel service-report-chart">
          <div className="panel-heading"><span className="panel-kicker">SAME DATE FILTER</span><h2>Service contribution</h2><p>Chart and table use the same employee group and period.</p></div>
          {rows.map(([name, role, count]) => <div className="service-bar-row" key={name}><div><strong>{name}</strong><span>{role}</span></div><div className="service-bar-track"><span style={{ width: `${Number(count) / 18 * 100}%` }} /></div><b>{count}</b></div>)}
          <div className="report-source-note">Bar values represent completed service lines, not ticket count.</div>
        </aside>
      </section>
    </>
  );
}

export default ServiceAndEmployeeReports;
