import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { useHrData, useHrSave } from "./hrApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import { employeeRow } from "./hrApi";

export default function LeaveFormPage() {
  const [params] = useSearchParams();
  const id = params.get("leaveId");
  const options = useHrData("/employees/options");
  const details = useHrData(id ? `/leaves/${id}` : null);
  if (!options.data) return <SettingsLoad result={options} />;
  if (id && !details.data) return <SettingsLoad result={details} />;
  return <LeaveForm key={id ?? params.toString()} options={options.data} record={details.data} params={params} />;
}

function LeaveForm({ options, record, params }) {
  const navigate = useNavigate();
  const employees = options.employees.map(employeeRow);
  const [employeeId, setEmployeeId] = useState(String(record?.employee_id ?? params.get("employeeId") ?? employees[0]?.id ?? ""));
  const { save, pending } = useHrSave();
  const editingLeave = record;
  const [startDate, setStartDate] = useState(record?.starts_at?.slice(0, 10) ?? options.today);
  const [startTime, setStartTime] = useState(record?.starts_at?.slice(11, 16) ?? "");
  const [endDate, setEndDate] = useState(record?.ends_at?.slice(0, 10) ?? options.today);
  const [endTime, setEndTime] = useState(record?.ends_at?.slice(11, 16) ?? "");
  const [reason, setReason] = useState(record?.reason ?? "");

  function submit(event) {
    event.preventDefault();
    void save(record ? "patch" : "post", record ? `/leaves/${record.id}` : "/leaves",
      { employee_id: employeeId, starts_at: `${startDate}T${startTime}`, ends_at: `${endDate}T${endTime}`, reason }, "Leave saved.",
      () => navigate("/employees-and-hr/leaves-and-availability", { replace: true }));
  }

  return (
    <div className="fd-dashboard fd-workflow-page ehr-page">
      <FrontDeskHeader title={editingLeave ? "Edit leave" : "Add leave"}>
        <Link className="fd-control" to="/services-and-inventory/create-service">
          <SalonIcon name="scissors" />Add service
        </Link>
        <Link className="fd-control" to="/services-and-inventory/product-form">
          <SalonIcon name="box" />Add inventory
        </Link>
      </FrontDeskHeader>
      <Link className="fd-back-link" to="/employees-and-hr/leaves-and-availability">
        <SalonIcon name="back" />Back to leaves & availability
      </Link>
      <form className="fd-card fd-page-panel fd-form-panel" onSubmit={submit}>
        <h2 className="fd-section-title">Leave details</h2>
        <div className="fd-form-grid">
          <div className="fd-field ehr-form-full-width floating-field si-floating-select">
            <label htmlFor="leave-employee">Employee <span className="fd-required">*</span></label>
            <select className="fd-input" id="leave-employee" name="employeeId" value={employeeId} required
              onChange={(event) => setEmployeeId(event.target.value)}>
              <option value="" disabled hidden></option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>{employee.name} — {employee.employeeCode}</option>
              ))}
            </select>
          </div>
          <div className="fd-field">
            <label htmlFor="leave-start-date">Start date <span className="fd-required">*</span></label>
            <input className="fd-input" id="leave-start-date" name="startDate" type="date" value={startDate} required
              onChange={(event) => setStartDate(event.target.value)} />
          </div>
          <div className="fd-field">
            <label htmlFor="leave-start-time">Start time <span className="fd-required">*</span></label>
            <input className="fd-input" id="leave-start-time" name="startTime" type="time" value={startTime} required
              onChange={(event) => setStartTime(event.target.value)} />
          </div>
          <div className="fd-field">
            <label htmlFor="leave-end-date">End date <span className="fd-required">*</span></label>
            <input className="fd-input" id="leave-end-date" name="endDate" type="date" min={startDate || undefined} value={endDate} required
              onChange={(event) => setEndDate(event.target.value)} />
          </div>
          <div className="fd-field">
            <label htmlFor="leave-end-time">End time <span className="fd-required">*</span></label>
            <input className="fd-input" id="leave-end-time" name="endTime" type="time" value={endTime} required
              onChange={(event) => setEndTime(event.target.value)} />
          </div>
          <div className="fd-field ehr-form-full-width floating-field">
            <label htmlFor="leave-reason">Reason <span className="ehr-optional">(optional)</span></label>
            <textarea className="fd-input fd-textarea" id="leave-reason" name="reason" rows="3"
              value={reason} placeholder=" "
              onChange={(event) => setReason(event.target.value)} />
          </div>
        </div>
        <div className="fd-form-actions">
          <Link className="fd-control" to="/employees-and-hr/leaves-and-availability">Cancel</Link>
          <button className="fd-control fd-primary" type="submit" disabled={pending || !employeeId}>{editingLeave ? "Save changes" : "Save leave"}</button>
        </div>
      </form>
    </div>
  );
}
