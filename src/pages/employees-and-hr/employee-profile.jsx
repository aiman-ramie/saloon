import "../../styles/pages/employees-and-hr/employee-profile.css";
import React from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

export const route = "/employees-and-hr/employee-profile";
export const category = "Employees & HR";
export const title = "Employee Profile";

function EmployeeProfile() {
  const navigate = useNavigate();
  const salaryHistory = [
    ["Nov 2026","PKR 85,000","PKR 85,000","Paid"],
    ["Oct 2026","PKR 85,000","PKR 85,000","Paid"],
    ["Sep 2026","PKR 82,000","PKR 0","Pending"],
  ];

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><button className="back-link" type="button" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back to employee directory</button></div><div className="heading-actions"><Link className="button button-outline" to="/employees-and-hr/shifts-and-work-schedule">View shifts</Link><Link className="button button-primary" to="/employees-and-hr/update-salary-form">Update salary</Link></div></div>
      <section className="panel detail-panel employee-profile-panel">
        <div className="detail-banner"><div className="avatar avatar-large">RA</div><div><span className="panel-kicker">EMP-002 · BARBER</span><h2>Rafiq Ahmad</h2><p>Employee profile · Demonstration record</p></div><span className="status-pill status-good"><span /> Active</span></div>
        <div className="detail-columns">
          <div><span className="panel-kicker">EMPLOYEE INFORMATION</span><DetailItem label="Phone" value="+92 301 1234567" /><DetailItem label="Address" value="Lahore" /><DetailItem label="Role" value="Barber" /></div>
          <div><span className="panel-kicker">EMPLOYMENT DETAILS</span><DetailItem label="Joining date" value="05 Aug 2025" /><DetailItem label="Fixed monthly salary" value="PKR 45,000" /><DetailItem label="Salary rule" value="Fixed; no attendance-based deduction" /></div>
        </div>
        <div className="detail-history employee-salary-history"><span className="panel-kicker">SALARY HISTORY</span><h3>Fixed salary payment records</h3><div className="table-wrap"><table><thead><tr>{["Period","Fixed salary snapshot","Paid amount","Status"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>{salaryHistory.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{index === 3 ? <span className={`status-pill ${cell === "Paid" ? "status-good" : "status-warning"}`}><span />{cell}</span> : cell}</td>)}</tr>)}</tbody></table></div></div>
      </section>
    </>
  );
}

function DetailItem({ label, value }) {
  return <div className="detail-item"><span>{label}</span><strong>{value}</strong></div>;
}

export default EmployeeProfile;
