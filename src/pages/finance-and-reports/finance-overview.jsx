import "../../styles/pages/finance-and-reports/finance-overview.css";
import React from "react";
import { Link } from "react-router-dom";

export const route = "/finance-and-reports/finance-overview";
export const category = "Finance & Reports";
export const title = "Finance Overview";

function FinanceOverview() {
  const stats = [["Invoiced total","PKR 86,000","Issued invoice amount"],["Collected","PKR 78,500","Successful payments less full refunds"],["Expenses","PKR 15,200","Finalized expenses"],["Net inflow","PKR 63,300","Collected less expenses"]];
  const rows = [
    ["20 Nov 2026","PKR 28,500","PKR 26,500","PKR 5,000","PKR 21,500"],
    ["19 Nov 2026","PKR 27,500","PKR 24,000","PKR 5,200","PKR 18,800"],
    ["18 Nov 2026","PKR 30,000","PKR 28,000","PKR 5,000","PKR 23,000"],
  ];
  const expenseCategories = [["Supplies","PKR 5,000",33],["Bills","PKR 4,200",28],["Repairs","PKR 3,000",20],["Other","PKR 3,000",19]];

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Separate invoice totals from collected payments, expenses and net cash.</p></div><label className="finance-date">Business date <input type="date" defaultValue="2026-11-20" /></label></div>
      <section className="stats-grid finance-stats">
        {stats.map(([label, value, note], index) => <article className="stat-card" key={label}><div className={`stat-icon stat-icon-${index % 3}`} /><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div></article>)}
      </section>
      <section className="content-grid finance-chart-grid">
        <div className="panel finance-sales-chart">
          <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">SALES VS COLLECTIONS</span><h2>Daily billed and collected</h2><p>PKR · same selected reporting period · demonstration data</p></div><Link className="text-button" to="/finance-and-reports/sales-and-collections-report">Open sales report</Link></div>
          <div className="finance-chart-legend"><span className="legend-invoiced" /> Invoiced <span className="legend-collected" /> Collected</div>
          {rows.map(([date, invoiced, collected]) => <div className="finance-compare-row" key={date}><span>{date}</span><div className="finance-compare-bars"><i style={{ width: `${Number(invoiced.replace(/\D/g, "")) / 300}%` }} /><b style={{ width: `${Number(collected.replace(/\D/g, "")) / 300}%` }} /></div><strong>{collected}</strong></div>)}
        </div>
        <aside className="panel finance-category-card">
          <div className="panel-heading"><span className="panel-kicker">FINALIZED EXPENSES</span><h2>Expense categories</h2><p>PKR · demonstration data</p></div>
          {expenseCategories.map(([name, value, percent]) => <div className="expense-category-row" key={name}><div><strong>{name}</strong><span>{value}</span></div><div className="expense-category-track"><i style={{ width: `${percent}%` }} /></div></div>)}
          <Link className="text-button" to="/finance-and-reports/expenses-register">Review expenses</Link>
        </aside>
      </section>
      <section className="panel records-panel finance-activity">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">FINANCE ACTIVITY SUMMARY</span><h2>Daily reconciliation</h2><p>Invoiced and collected are separate measures; collected values exclude full refunds.</p></div><Link className="text-button" to="/finance-and-reports/daily-closing">Close day</Link></div>
        <div className="table-wrap"><table><thead><tr>{["Business date","Invoice total","Collected","Expenses","Net inflow"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{index === 0 ? <strong>{cell}</strong> : cell}</td>)}</tr>)}</tbody></table></div>
        <div className="table-footer"><span>Demonstration figures only · production values must come from saved ledgers.</span><div className="heading-actions"><Link className="button button-outline" to="/finance-and-reports/sales-and-collections-report">Sales report</Link><Link className="button button-primary" to="/finance-and-reports/daily-closing">Close day</Link></div></div>
      </section>
    </>
  );
}

export default FinanceOverview;
