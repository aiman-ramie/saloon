import "../../styles/pages/super-admin/platform-dashboard.css";
import React, { useState } from "react";
import { Link } from "react-router-dom";

export const route = "/super-admin/platform-dashboard";
export const category = "Super Admin";
export const title = "Platform Dashboard";

function PlatformDashboard() {
  const [period, setPeriod] = useState("This month");
  const metrics = [["Registered salons","42"],["Active","35"],["Expiring soon","4"],["Expired","3"]];
  const summaries = [
    ["This week","3","2","35"],
    ["Last week","2","4","34"],
    ["This month","8","6","35"],
  ];
  const expiring = [
    ["Elite Salon","Professional","28 Nov 2026"],
    ["Glow Studio","Basic","25 Nov 2026"],
    ["Urban Shears","Enterprise","30 Nov 2026"],
  ];
  const recent = [
    ["S-042","Elite Salon","Professional","Active","28 Nov 2026"],
    ["S-041","Glow Studio","Basic","Expiring soon","25 Nov 2026"],
    ["S-040","Urban Shears","Enterprise","Active","30 Nov 2026"],
  ];

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Platform-wide subscription and salon summaries. Figures shown are demonstration data.</p></div><div className="heading-actions"><Link className="button button-outline" to="/super-admin/registered-salons">Registered salons</Link><Link className="button button-primary" to="/super-admin/create-salon-and-assign-package">Create salon</Link></div></div>
      <section className="stats-grid platform-stats">{metrics.map(([label, value], index) => <article className="stat-card" key={label}><div className={`stat-icon stat-icon-${index % 3}`} /><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>Current subscription register</small></div></article>)}</section>
      <section className="panel records-panel platform-summary-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">SUBSCRIPTION ACTIVITY</span><h2>Weekly / monthly summary</h2><p>Table summaries only; status counts are based on authoritative subscription records.</p></div><label className="platform-period">Period <select value={period} onChange={(event) => setPeriod(event.target.value)}><option>This month</option><option>Last month</option><option>This quarter</option></select></label></div>
        <div className="table-wrap"><table><thead><tr>{["Period","Created","Renewed","Active salons"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>{summaries.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{index === 0 ? <strong>{cell}</strong> : cell}</td>)}</tr>)}</tbody></table></div>
      </section>
      <section className="content-grid platform-lists">
        <section className="panel records-panel">
          <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">EXPIRING SUBSCRIPTIONS</span><h2>Requires attention</h2></div><Link className="text-button" to="/super-admin/registered-salons">Open register</Link></div>
          <div className="table-wrap"><table><thead><tr>{["Salon","Package","Expiry"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>{expiring.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{index === 0 ? <strong>{cell}</strong> : cell}</td>)}</tr>)}</tbody></table></div>
        </section>
        <section className="panel records-panel">
          <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">RECENTLY REGISTERED</span><h2>Salons</h2></div><Link className="text-button" to="/super-admin/registered-salons">View all</Link></div>
          <div className="table-wrap"><table><thead><tr>{["ID","Salon","Package","Status","Expires"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>{recent.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{index === 3 ? <span className={`status-pill ${cell === "Active" ? "status-good" : "status-warning"}`}><span />{cell}</span> : cell}</td>)}</tr>)}</tbody></table></div>
        </section>
      </section>
    </>
  );
}

export default PlatformDashboard;
