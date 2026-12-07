import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { useHrData, useHrSave } from "./hrApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import { employeeRow } from "./hrApi";
import { confirmAction, showToast } from "../../components/feedback.js";

export default function ReceptionistPasswordFormPage() {
  const [searchParams] = useSearchParams();
  const employeeId = Number(searchParams.get("employeeId"));
  const result = useHrData(employeeId ? `/employees/${employeeId}` : null);
  const employee = result.data && employeeRow(result.data);
  const [username, setUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const navigate = useNavigate();
  const { save, pending } = useHrSave();

  useEffect(() => {
    setUsername(employee?.login_username ?? "");
  }, [employee?.id, employee?.login_username]);

  async function submit(event) {
    event.preventDefault();
    if (!employee?.receptionist || pending) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (newPassword !== confirmPassword) {
      showToast("The passwords must match.", "error");
      return;
    }
    if (!await confirmAction({ title: "Save receptionist credentials?", message: employee.name })) return;
    void save("post", `/employees/${employeeId}/receptionist-password`, fields, "Receptionist credentials saved.",
      () => navigate(`/employees-and-hr/employee-profile/${employeeId}`, { replace: true }));
  }

  return (
    <div className="fd-dashboard fd-workflow-page ehr-page">
      <FrontDeskHeader title="Reset receptionist password">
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
      {!employee?.receptionist ? (
        <section className="fd-card fd-page-panel ehr-admin-notice">
          <h2 className="fd-section-title">Salon Admin only</h2>
          <p>Only an authorized administrator can reset a receptionist password.</p>
        </section>
      ) : (
        <form className="fd-card fd-page-panel fd-form-panel" onSubmit={submit}>
          <h2 className="fd-section-title ehr-admin-banner"><SalonIcon name="lock" size={22} />Salon Admin only</h2>
          <h2 className="fd-section-title">Employee details</h2>
          <div className="ehr-employee-identity">
            <span>{employee.name}</span>
            <span className="ehr-role-chip">Receptionist</span>
          </div>
          <h2 className="fd-section-title ehr-reset-password-title">Reset password</h2>
          <div className="fd-form-grid ehr-password-grid">
            <div className="fd-field ehr-form-full-width floating-field">
              <label htmlFor="receptionist-username">Login username <span className="fd-required">*</span></label>
              <input className="fd-input" id="receptionist-username" name="username" type="text" required minLength="3" maxLength="80"
                autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} placeholder=" " />
            </div>
            {!employee.user_id && <div className="fd-field ehr-form-full-width floating-field">
              <label htmlFor="receptionist-email">Login email</label>
              <input className="fd-input" id="receptionist-email" name="email" type="email" required placeholder=" " />
            </div>}
            <div className="fd-field ehr-form-full-width floating-field">
              <label htmlFor="new-password">New password <span className="fd-required">*</span></label>
              <div className="ehr-password-input">
                <input className="fd-input" id="new-password" name="new_password" type={showPasswords ? "text" : "password"}
                  autoComplete="new-password" minLength="8" required value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}  placeholder=" "/>
                <button className="ehr-password-visibility" type="button" aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
                  onClick={() => setShowPasswords(!showPasswords)}><SalonIcon name={showPasswords ? "eye" : "eyeOff"} size={20} /></button>
              </div>
            </div>
            <div className="fd-field ehr-form-full-width floating-field">
              <label htmlFor="confirm-password">Confirm password <span className="fd-required">*</span></label>
              <div className="ehr-password-input">
                <input className="fd-input" id="confirm-password" name="new_password_confirmation" type={showPasswords ? "text" : "password"}
                  autoComplete="new-password" minLength="8" required value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}  placeholder=" "/>
                <button className="ehr-password-visibility" type="button" aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
                  onClick={() => setShowPasswords(!showPasswords)}><SalonIcon name={showPasswords ? "eye" : "eyeOff"} size={20} /></button>
              </div>
            </div>
          </div>
          <div className="fd-form-actions">
            <Link className="fd-control" to={`/employees-and-hr/employee-profile/${employee.id}`}>Cancel</Link>
            <button className="fd-control fd-primary" type="submit" disabled={pending}>Save password</button>
          </div>
        </form>
      )}
    </div>
  );
}
