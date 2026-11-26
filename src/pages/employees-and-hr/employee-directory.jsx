import "../../styles/pages/employees-and-hr/employee-directory.css";
import React, { useState } from "react";
import { Plus, Search } from "lucide-react";

export const route = "/employees-and-hr/employee-directory";
export const category = "Employees & HR";
export const title = "Employee Directory";

function EmployeeDirectory() {
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const columns = ["Employee ID","Employee","Role","Contact"];
  const summary = [["Team members","12","Active employees"],["Working today","09","On schedule"],["On leave","01","Today"]];
  const rows = [["EMP-001","Ayesha Khan","Stylist","+92 300 1234567"],["EMP-002","Bilal Ahmed","Therapist","+92 301 1234568"],["EMP-003","Sara Malik","Nail technician","+92 302 1234569"],["EMP-004","Omar Farooq","Front desk","+92 303 1234570"]].filter((row) => row.join(" ").toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Manage records and daily workspace activity.</p></div><div className="heading-actions"><button className="button button-primary" type="button" onClick={() => setNotice("New record form opened.")}><Plus size={16} /> Add record</button></div></div>
      <section className="stats-grid">{summary.map(([label, value, note], index) => <article className="stat-card" key={label}><div className={`stat-icon stat-icon-${index}`} /><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div></article>)}</section>
      <section className="panel records-panel"><div className="panel-heading panel-heading-row"><div><span className="panel-kicker">WORKSPACE</span><h2>{title} records</h2></div></div><div className="table-toolbar"><label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search records..." /></label></div><div className="table-wrap"><table><thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}<th>Actions</th></tr></thead><tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{columns[index] === "Status" ? <span className="status-pill status-good"><span />{cell}</span> : cell}</td>)}<td><button className="row-action" type="button" onClick={() => setNotice("Opened " + row[0] + ".")}>•••</button></td></tr>)}</tbody></table></div></section>
      {notice && <div className="toast" role="status">{notice}</div>}
    </>
  );
}

export default EmployeeDirectory;
