import "../../styles/pages/help/keyboard-shortcuts.css";
import React, { useState } from "react";
import { CalendarDays, CircleDollarSign, Search, Users } from "lucide-react";

export const route = "/help/keyboard-shortcuts";
export const category = "Help";
export const title = "Keyboard Shortcuts";

function KeyboardShortcuts() {
  const [search, setSearch] = useState("");
  const stats = [["Navigation","⌘ K","Open global search"],["Create new","⌘ N","Start a new record"],["Save form","⌘ S","Save your changes"]];
  const columns = ["Action","Windows / Linux","macOS","Description"];
  const rows = [["Global search","Ctrl + K","⌘ + K","Find pages and records"],["Create new","Ctrl + N","⌘ + N","Open a new record form"],["Save form","Ctrl + S","⌘ + S","Save the current form"]].filter((row) => row.join(" ").toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Monitor performance and recent activity.</p></div></div>
      <section className="stats-grid">
        {stats.map(([label, value, note], index) => { const Icon = [CalendarDays, Users, CircleDollarSign][index]; return <StatCard key={label} icon={<Icon size={20} />} label={label} value={value} note={note} />; })}
      </section>
      <section className="panel records-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">AT A GLANCE</span><h2>Recent activity</h2></div></div>
        <div className="table-toolbar"><label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search records..." /></label></div>
        <div className="table-wrap"><table><thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{columns[index] === "Status" ? <span className="status-pill status-good"><span />{cell}</span> : cell}</td>)}</tr>)}</tbody></table></div>
      </section>
    </>
  );
}

function StatCard({ icon, label, value, note }) {
  return <article className="stat-card"><div className="stat-icon">{icon}</div><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div></article>;
}

export default KeyboardShortcuts;
