import React from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { useHrData, useHrSave } from "./hrApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import { label } from "./hrApi";

export default function EmployeeFormPage() {
  const [params] = useSearchParams();
  const id = params.get("employeeId");
  const options = useHrData("/employees/options");
  const details = useHrData(id ? `/employees/${id}` : null);
  if (!options.data) return <SettingsLoad result={options} />;
  if (id && !details.data) return <SettingsLoad result={details} />;
  return <EmployeeForm key={id ?? "new"} editingEmployee={details.data} options={options.data} />;
}

function EmployeeForm({ editingEmployee, options }) {
  const navigate = useNavigate();
  const { save, pending } = useHrSave();

  function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    void save(editingEmployee ? "patch" : "post", editingEmployee ? `/employees/${editingEmployee.id}` : "/employees",
      fields, editingEmployee ? "Employee updated." : "Employee added.",
      () => navigate("/employees-and-hr/employee-directory", { replace: true }));
  }

  return (
    <div className="fd-dashboard fd-workflow-page ehr-page">
      <FrontDeskHeader title={editingEmployee ? "Edit employee" : "Add employee"}>
        <Link className="fd-control" to="/services-and-inventory/create-service">
          <SalonIcon name="scissors" />Add service
        </Link>
        <Link className="fd-control" to="/services-and-inventory/product-form">
          <SalonIcon name="box" />Add inventory
        </Link>
      </FrontDeskHeader>
      <Link className="fd-back-link" to="/employees-and-hr/employee-directory">
        <SalonIcon name="back" />Back to directory
      </Link>
      <form className="fd-card fd-page-panel fd-form-panel" onSubmit={submit}>
        <h2 className="fd-section-title">Employee details</h2>
        <div className="fd-form-grid">
          <div className="fd-field floating-field">
            <label htmlFor="employee-name">Name <span className="fd-required">*</span></label>
            <input className="fd-input" id="employee-name" name="name" type="text" autoComplete="name" required
              defaultValue={editingEmployee?.name} placeholder=" " />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="employee-phone">Phone <span className="fd-required">*</span></label>
            <input className="fd-input" id="employee-phone" name="phone" type="tel" autoComplete="tel" required
              defaultValue={editingEmployee?.phone} placeholder=" " />
          </div>
          <div className="fd-field floating-field si-floating-select">
            <label htmlFor="employee-role">Role <span className="fd-required">*</span></label>
            <select className="fd-input" id="employee-role" name="role" required defaultValue={editingEmployee?.role || ""}>
              <option value="" disabled hidden></option>
              {options.roles.map((role) => <option key={role} value={role}>{label(role)}</option>)}
            </select>
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="employee-salary">Fixed monthly salary <span className="fd-required">*</span></label>
            <div className="ehr-money-input">
              <span>{options.currency}</span>
              <input className="fd-input" id="employee-salary" name={editingEmployee ? undefined : "fixed_monthly_salary"} type="number" min="0.01" step="0.01" required={!editingEmployee} readOnly={Boolean(editingEmployee)}
                defaultValue={editingEmployee?.fixed_monthly_salary} placeholder=" " />
            </div>
          </div>
        </div>
        <div className="fd-form-actions">
          <Link className="fd-control" to="/employees-and-hr/employee-directory">Cancel</Link>
          <button className="fd-control fd-primary" type="submit" disabled={pending}>{editingEmployee ? "Save changes" : "Save employee"}</button>
        </div>
      </form>
    </div>
  );
}
