import "../../styles/pages/employees-and-hr/fixed-salary-and-payment-history.css";
import React from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

export const route = "/employees-and-hr/fixed-salary-and-payment-history";
export const category = "Employees & HR";
export const title = "Fixed Salary and Payment History";

function FixedSalaryAndPaymentHistory() {
  const navigate = useNavigate();
  const rows = [
    ["SAL-101","Ayesha Khan","Nov 2026","PKR 50,000","PKR 50,000","Paid"],
    ["SAL-102","Rafiq Ahmad","Nov 2026","PKR 45,000","PKR 0","Pending"],
    ["SAL-103","Sara Noor","Nov 2026","PKR 42,000","PKR 42,000","Paid"],
  ];

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><button className="back-link" type="button" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</button></div><div className="heading-actions"><Link className="button button-primary" to="/employees-and-hr/salary-payment-form">Record salary payment</Link></div></div>
      <section className="stats-grid salary-history-stats">
        {[["Employees","12"],["Fixed payroll","PKR 520,000"],["Paid records","9"],["Pending","3"]].map(([label, value]) => <article className="stat-card" key={label}><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>Monthly register · demonstration data</small></div></article>)}
      </section>
      <section className="panel records-panel salary-register">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">FIXED SALARY ONLY</span><h2>Monthly salary payment register</h2><p>No attendance-based calculation, tax or penalty deduction is applied here.</p></div><label className="salary-month">Month <input type="month" defaultValue="2026-11" /></label></div>
        <div className="table-wrap"><table><thead><tr>{["Salary ID","Employee","Salary month","Fixed salary snapshot","Paid amount","Payment status","Actions"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>
          {rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{index === 5 ? <span className={`status-pill ${cell === "Paid" ? "status-good" : "status-warning"}`}><span />{cell}</span> : cell}</td>)}<td>{row[5] === "Pending" ? <Link className="text-button" to="/employees-and-hr/salary-payment-form">Record payment</Link> : <span className="text-muted">Already paid</span>}</td></tr>)}
        </tbody></table></div>
        <div className="table-footer"><span>One paid salary per employee and month; duplicate paid records must be rejected.</span><span>Demonstration records · not live payroll</span></div>
      </section>
    </>
  );
}

export default FixedSalaryAndPaymentHistory;
