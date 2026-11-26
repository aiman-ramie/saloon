import "../../styles/pages/finance-and-reports/daily-closing.css";
import React, { useMemo, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const route = "/finance-and-reports/daily-closing";
export const category = "Finance & Reports";
export const title = "Daily Closing";

const priorCloses = [
  ["Mon, 13 Jan 2025", "PKR 86,300.00", "PKR 86,300.00", "PKR 0.00", "Rafiq Ahmad"],
  ["Sun, 12 Jan 2025", "PKR 78,450.00", "PKR 78,450.00", "PKR -50.00", "Rafiq Ahmad"],
  ["Sat, 11 Jan 2025", "PKR 95,900.00", "PKR 95,900.00", "PKR 0.00", "Rafiq Ahmad"],
  ["Fri, 10 Jan 2025", "PKR 88,150.00", "PKR 88,200.00", "PKR 50.00", "Rafiq Ahmad"],
];

function DailyClosing() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const rows = useMemo(
    () => priorCloses.filter((row) => row.join(" ").toLowerCase().includes(search.toLowerCase())),
    [search],
  );

  function openClose() {
    navigate("/finance-and-reports/close-day-form");
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">Finance &amp; Reports</div>
          <h1>Cash reconciliation</h1>
        </div>
      </div>

      <section className="panel reconciliation-overview">
        <div className="panel-heading panel-heading-row">
          <h2>Cash reconciliation overview</h2>
          <div className="reconciliation-date">Business date: <strong>Tue, 14 Jan 2025</strong></div>
        </div>
        <div className="cash-summary">
          {[["Opening Cash", "PKR 10,000.00"], ["Cash Receipts", "PKR 92,450.00"], ["Cash Refunds", "PKR 1,500.00"], ["Cash Expenses", "PKR 8,250.00"], ["Expected Cash", "PKR 92,700.00"]].map(([label, value]) => (
            <article className={label === "Expected Cash" ? "cash-total" : ""} key={label}>
              <span>{label}</span><strong>{value}</strong>
            </article>
          ))}
        </div>
        <div className="reconciliation-actions">
          <button className="button button-primary" type="button" onClick={() => setNotice("Opening float form opened.")}>Set opening float</button>
          <button className="button button-outline" type="button" onClick={openClose}>Preview close</button>
          <button className="button button-outline" type="button" onClick={() => setNotice("Showing prior close details.")}>View previous close</button>
        </div>
      </section>

      <section className="panel prior-closes">
        <div className="panel-heading panel-heading-row">
          <h2>Prior closes</h2>
          <label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search prior closes..." /></label>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr>{["Date", "Expected Cash", "Counted Cash", "Variance", "Closed By", "View"].map((header) => <th key={header}>{header}</th>)}</tr></thead>
            <tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{index === 3 ? <strong className={cell === "PKR 0.00" ? "" : "variance-value"}>{cell}</strong> : cell}</td>)}<td><button className="outline-row-button" type="button" onClick={openClose}>View</button></td></tr>)}</tbody>
          </table>
        </div>
        <div className="table-footer"><span /><div className="pagination"><button disabled>Previous</button><button className="page-current">1</button><button onClick={() => setNotice("Page 2 selected.")}>2</button><button onClick={() => setNotice("Page 2 selected.")}>Next <ArrowRight size={13} /></button></div></div>
      </section>

      {notice && <div className="toast" role="status">{notice}</div>}
    </>
  );
}

export default DailyClosing;
