import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { useHrData, useHrSave } from "./hrApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import { formatPrice } from "../services-and-inventory/inventoryApi";
import { employeeRow } from "./hrApi";


export default function UpdateSalaryFormPage() {
  const [searchParams] = useSearchParams();
  const employeeId = Number(searchParams.get("employeeId"));
  const result = useHrData(employeeId ? `/employees/${employeeId}` : null);
  const employee = result.data && employeeRow(result.data);
  const [newSalary, setNewSalary] = useState("");
  const [effectiveDate, setEffectiveDate] = useState("");
  const navigate = useNavigate();
  const { save, pending } = useHrSave();

  function submit(event) {
    event.preventDefault();
    if (!employee) return;
    void save("post", `/employees/${employeeId}/salary-rates`,
      { amount: newSalary, effective_date: effectiveDate || employee.today }, "Salary rate saved.",
      () => navigate(`/employees-and-hr/employee-profile/${employeeId}`, { replace: true }));
  }

  return (
    <div className="fd-dashboard fd-workflow-page ehr-page">
      <FrontDeskHeader title="Update salary">
        <Link className="fd-control" to="/services-and-inventory/create-service">
          <SalonIcon name="scissors" />Add service
        </Link>
        <Link className="fd-control" to="/services-and-inventory/product-form">
          <SalonIcon name="box" />Add inventory
        </Link>
      </FrontDeskHeader>
      <Link className="fd-back-link" to={employee ? `/employees-and-hr/employee-profile/${employee.id}` : "/employees-and-hr/employee-directory"}>
        <SalonIcon name="back" />{employee ? "Back to employee profile" : "Back to directory"}
      </Link>
      <SettingsLoad result={result} />
      {!employee ? (
        <section className="fd-card fd-page-panel"><h2 className="fd-section-title">Employee not found</h2></section>
      ) : (
        <form className="fd-card fd-page-panel fd-form-panel" onSubmit={submit}>
          <h2 className="fd-section-title">Employee details</h2>
          <div className="ehr-salary-summary ehr-salary-update-summary">
            <div><span>Employee name</span><strong>{employee.name}</strong></div>
            <div><span>Current fixed salary</span><strong>{formatPrice(employee.salary, employee.currency)}</strong></div>
          </div>
          <h2 className="fd-section-title ehr-update-salary-title">Update salary</h2>
          <div className="fd-form-grid">
            <div className="fd-field floating-field">
              <label htmlFor="new-monthly-salary">New monthly salary (PKR) <span className="fd-required">*</span></label>
              <div className="ehr-money-input">
                <span>{employee.currency}</span>
                <input className="fd-input" id="new-monthly-salary" name="salary" type="number" min="0.01" step="0.01"
                  placeholder=" " value={newSalary} required onChange={(event) => setNewSalary(event.target.value)} />
              </div>
            </div>
            <div className="fd-field">
              <label htmlFor="salary-effective-date">Effective date <span className="fd-required">*</span></label>
              <input className="fd-input" id="salary-effective-date" name="effectiveDate" type="date" value={effectiveDate || employee.today} min={employee.today} required
                onChange={(event) => setEffectiveDate(event.target.value)} />
            </div>
          </div>
          <p className="ehr-retained-note">Existing salary history is retained.</p>
          <div className="fd-form-actions">
            <Link className="fd-control" to={`/employees-and-hr/employee-profile/${employee.id}`}>Cancel</Link>
            <button className="fd-control fd-primary" type="submit" disabled={pending}>Save salary</button>
          </div>
        </form>
      )}
    </div>
  );
}
