import "../../styles/pages/services-and-inventory/inventory-overview-and-alerts.css";
import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Link } from "react-router-dom";

export const route = "/services-and-inventory/inventory-overview-and-alerts";
export const category = "Services & Inventory";
export const title = "Inventory Overview and Alerts";

function InventoryOverviewAndAlerts() {
  const [search, setSearch] = useState("");
  const stats = [["Active products","18","Catalog products"],["Low stock","2","On hand at or below minimum"],["Out of stock","1","No available units"],["Movements","36","Selected business date"]];
  const bars = [["Mon",24],["Tue",38],["Wed",19],["Thu",48],["Fri",32],["Sat",56],["Sun",28]];
  const alerts = [
    ["Hair color","SKU-102","8","10","Low stock","Correction · ADJ-104"],
    ["Keratin mask","SKU-105","3","5","Low stock","Retail sale · INV-1039"],
    ["Skin cream","SKU-108","0","4","Out of stock","Retail sale · INV-1037"],
  ];
  const filteredAlerts = useMemo(() => alerts.filter((row) => row.join(" ").toLowerCase().includes(search.toLowerCase())), [alerts, search]);

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Stock balances and alerts are derived from posted movements and each product's minimum level.</p></div><label className="inventory-date">Business date <input type="date" defaultValue="2026-11-21" /></label></div>
      <section className="stats-grid inventory-stats">
        {stats.map(([label, value, note], index) => <article className="stat-card" key={label}><div className={`stat-icon stat-icon-${index % 3}`} /><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div></article>)}
      </section>
      <section className="content-grid inventory-overview-grid">
        <div className="panel inventory-chart">
          <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">MOVEMENT VOLUME</span><h2>Stock movements by day</h2><p>Movement count · demonstration data</p></div><Link className="text-button" to="/services-and-inventory/stock-history">Open stock history</Link></div>
          <div className="inventory-bars" role="img" aria-label="Demonstration stock movement counts by weekday">{bars.map(([day, value]) => <div className="inventory-bar" key={day}><span className="inventory-bar-value">{value}</span><span className="inventory-bar-fill" style={{ height: `${value / 60 * 100}%` }} /><small>{day}</small></div>)}</div>
          <div className="chart-legend"><span /> Receipts, sales, service use and corrections</div>
        </div>
        <aside className="panel inventory-alert-note"><span className="panel-kicker">ALERT RULE</span><h2>Threshold-based stock watch</h2><p>Low stock is active when on-hand is less than or equal to the saved minimum. Alerts clear once stock rises above that threshold.</p><Link className="button button-outline" to="/services-and-inventory/inventory-products">View products</Link></aside>
      </section>
      <section className="panel records-panel inventory-alert-table">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">LIVE STOCK ALERTS</span><h2>Products needing attention</h2></div><Link className="text-button" to="/services-and-inventory/stock-corrections">Adjust stock</Link></div>
        <div className="table-toolbar"><label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search product or SKU" /></label><span className="report-table-note">Examples only · not live stock</span></div>
        <div className="table-wrap"><table><thead><tr>{["Product","SKU","On hand","Minimum","Alert","Last movement"].map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>
          {filteredAlerts.map((row) => <tr key={row[1]}>{row.map((cell, index) => <td key={index}>{index === 4 ? <span className={`status-pill ${cell === "Out of stock" ? "status-danger" : "status-warning"}`}><span />{cell}</span> : cell}</td>)}</tr>)}
          {filteredAlerts.length === 0 && <tr><td className="empty-state" colSpan="6">No stock alerts match your search.</td></tr>}
        </tbody></table></div>
      </section>
    </>
  );
}

export default InventoryOverviewAndAlerts;
