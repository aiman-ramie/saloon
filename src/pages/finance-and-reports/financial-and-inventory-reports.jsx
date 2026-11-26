import "../../styles/pages/finance-and-reports/financial-and-inventory-reports.css";
import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";

export const route = "/finance-and-reports/financial-and-inventory-reports";
export const category = "Finance & Reports";
export const title = "Financial and Inventory Reports";

function FinancialAndInventoryReports() {
  const [search, setSearch] = useState("");
  const rows = [
    ["Hair serum","SKU-100","59","PKR 950","PKR 56,050","10","In stock"],
    ["Shampoo","SKU-101","22","PKR 780","PKR 17,160","5","In stock"],
    ["Hair color","SKU-102","8","PKR 1,800","PKR 14,400","10","Low stock"],
  ];
  const filteredRows = useMemo(() => rows.filter((row) => row.join(" ").toLowerCase().includes(search.toLowerCase())), [rows, search]);
  const stats = [["Stock value","PKR 87,610","Weighted-average purchase cost"],["Products valued","3","Products with saved cost"],["Low stock","1","On hand at or below minimum"],["As of","21 Nov 2026","Business date"]];

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Review movement-ledger inventory value and product stock as of the selected business date.</p></div></div>
      <section className="report-filters panel">
        <label className="form-field"><span>As-of business date</span><input type="date" defaultValue="2026-11-21" /></label>
        <label className="form-field"><span>Category</span><select defaultValue="all"><option value="all">All categories</option><option>Hair care</option><option>Color</option></select></label>
        <label className="form-field"><span>Stock state</span><select defaultValue="all"><option value="all">All products</option><option>Low stock</option><option>Out of stock</option></select></label>
        <div className="report-source-note">Inventory value uses moving weighted-average cost; historical prices remain unchanged.</div>
      </section>
      <section className="stats-grid report-stats">
        {stats.map(([label, value, note], index) => <article className="stat-card" key={label}><div className={`stat-icon stat-icon-${index % 3}`} /><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div></article>)}
      </section>
      <section className="panel records-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">INVENTORY VALUATION</span><h2>Stock value by product</h2><p>Demonstration values only. Live totals require the inventory read model.</p></div></div>
        <div className="table-toolbar"><label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search product or SKU" /></label></div>
        <div className="table-wrap"><table><thead><tr>{["Product","SKU","On hand","Weighted-average cost","Stock value","Minimum","Alert"].map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>
          {filteredRows.map((row) => <tr key={row[1]}>{row.map((cell, index) => <td key={index}>{index === 6 ? <span className={`status-pill ${cell === "Low stock" ? "status-warning" : "status-good"}`}><span />{cell}</span> : cell}</td>)}</tr>)}
          {filteredRows.length === 0 && <tr><td className="empty-state" colSpan="7">No products match this report.</td></tr>}
        </tbody></table></div>
        <div className="table-footer"><span>Products without a saved cost are excluded from stock-value totals.</span></div>
      </section>
    </>
  );
}

export default FinancialAndInventoryReports;
