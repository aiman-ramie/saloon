import "../../styles/pages/finance-and-reports/sales-and-collections-report.css";
import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";

export const route = "/finance-and-reports/sales-and-collections-report";
export const category = "Finance & Reports";
export const title = "Sales and Collections Report";

function SalesAndCollectionsReport() {
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("This month");
  const rows = [
    ["INV-1042","20 Nov 2026","Ayesha Khan","PKR 3,150","PKR 3,150","PKR 0","PKR 3,150","Paid"],
    ["INV-1041","20 Nov 2026","Bilal Ahmed","PKR 2,200","PKR 0","PKR 0","PKR 0","Unpaid"],
    ["INV-1039","19 Nov 2026","Sara Malik","PKR 4,500","PKR 4,500","PKR 4,500","PKR 0","Refunded"],
    ["INV-1037","18 Nov 2026","Hina Abbas","PKR 1,800","PKR 1,800","PKR 0","PKR 1,800","Paid"],
  ];
  const filteredRows = useMemo(
    () => rows.filter((row) => row.join(" ").toLowerCase().includes(search.toLowerCase())),
    [rows, search],
  );
  const summary = [["Invoiced","PKR 11,650","Invoice totals"],["Collected","PKR 4,950","Successful payments less full refunds"],["Unpaid","PKR 2,200","No payment recorded"],["Refunded","PKR 4,500","Shown separately"]];

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Compare invoiced amounts, successful collections, unpaid invoices and full refunds.</p></div></div>
      <section className="report-filters panel">
        <label className="form-field"><span>Reporting period</span><select value={period} onChange={(event) => setPeriod(event.target.value)}><option>This month</option><option>Last month</option><option>Custom range</option></select></label>
        <label className="form-field"><span>From</span><input type="date" /></label>
        <label className="form-field"><span>To</span><input type="date" /></label>
        <label className="form-field"><span>Payment method</span><select defaultValue="all"><option value="all">All methods</option><option>Cash</option><option>Card</option><option>Bank transfer</option></select></label>
      </section>
      <section className="stats-grid report-stats">{summary.map(([label, value, note], index) => <article className="stat-card" key={label}><div className={`stat-icon stat-icon-${index % 3}`} /><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div></article>)}</section>
      <section className="panel records-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">SAVED INVOICES & PAYMENT FACTS</span><h2>Sales and collections register</h2><p>Paid amounts, refunds and net collections are shown independently. Unpaid means no payment has been recorded.</p></div><span className="status-pill status-neutral">{period}</span></div>
        <div className="table-toolbar"><label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search invoice or customer" /></label><span className="report-table-note">Demonstration rows · values are not live financial data</span></div>
        <div className="table-wrap"><table><thead><tr>{["Invoice","Business date","Customer","Invoiced","Paid","Refunded","Net collected","State"].map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>
          {filteredRows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{index === 7 ? <span className={`status-pill ${cell === "Paid" ? "status-good" : cell === "Unpaid" ? "status-warning" : "status-neutral"}`}><span />{cell}</span> : cell}</td>)}</tr>)}
          {filteredRows.length === 0 && <tr><td className="empty-state" colSpan="8">No invoices match this search.</td></tr>}
        </tbody></table></div>
        <div className="table-footer"><span>Refunded amounts remain separate and do not count as unpaid.</span></div>
      </section>
    </>
  );
}

export default SalesAndCollectionsReport;
