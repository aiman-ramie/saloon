import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { useHrData, useHrSave } from "./hrApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import { employeeRow } from "./hrApi";

export default function ShiftFormPage() {
  const [params] = useSearchParams();
  const id = params.get("shiftId");
  const options = useHrData("/employees/options");
  const details = useHrData(id ? `/shifts/${id}` : null);
  if (!options.data) return <SettingsLoad result={options} />;
  if (id && !details.data) return <SettingsLoad result={details} />;
  return <ShiftForm key={id ?? params.toString()} options={options.data} record={details.data} params={params} />;
}

function ShiftForm({ options, record, params }) {
  const navigate = useNavigate();
  const employees = options.employees.map(employeeRow);
  const [employeeId, setEmployeeId] = useState(String(record?.employee_id ?? params.get("employeeId") ?? employees[0]?.id ?? ""));
  const { save, pending } = useHrSave();
  const editingShift = record;
  const [date, setDate] = useState(record?.business_date ?? options.today);
  const [startTime, setStartTime] = useState(record?.start_time?.slice(0, 5) ?? "");
  const [endTime, setEndTime] = useState(record?.end_time?.slice(0, 5) ?? "");
  const [dayOff, setDayOff] = useState(Boolean(record?.is_day_off));

  function submit(event) {
    event.preventDefault();
    void save(record ? "patch" : "post", record ? `/shifts/${record.id}` : "/shifts",
      { employee_id: employeeId, business_date: date, is_day_off: dayOff, start_time: dayOff ? null : startTime, end_time: dayOff ? null : endTime }, "Shift saved.",
      () => navigate("/employees-and-hr/shifts-and-work-schedule", { replace: true }));
  }

  return (
    <div className="fd-dashboard fd-workflow-page ehr-page">
      <FrontDeskHeader title={editingShift ? "Edit shift" : "Assign shift"}>
        <Link className="fd-control" to="/services-and-inventory/create-service">
          <SalonIcon name="scissors" />Add service
        </Link>
        <Link className="fd-control" to="/services-and-inventory/product-form">
          <SalonIcon name="box" />Add inventory
        </Link>
      </FrontDeskHeader>
      <Link className="fd-back-link" to="/employees-and-hr/shifts-and-work-schedule">
        <SalonIcon name="back" />Back to shifts & work schedule
      </Link>
      <form className="fd-card fd-page-panel fd-form-panel" onSubmit={submit}>
        <h2 className="fd-section-title">Shift details</h2>
        <div className="fd-form-grid">
          <div className="fd-field ehr-form-full-width floating-field si-floating-select">
            <label htmlFor="shift-employee">Employee <span className="fd-required">*</span></label>
            <select className="fd-input" id="shift-employee" name="employeeId" value={employeeId} required
              onChange={(event) => setEmployeeId(event.target.value)}>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>{employee.name} — {employee.employeeCode}</option>
              ))}
            </select>
          </div>
          <div className="fd-field">
            <label htmlFor="shift-date">Business date <span className="fd-required">*</span></label>
            <input className="fd-input" id="shift-date" name="date" type="date" value={date} required
              onChange={(event) => setDate(event.target.value)} />
          </div>
          <div className="fd-field">
            <label htmlFor="shift-start-time">Start time <span className="fd-required">*</span></label>
            <input className="fd-input" id="shift-start-time" name="startTime" type="time" value={startTime}
              required={!dayOff} disabled={dayOff}
              onChange={(event) => setStartTime(event.target.value)} />
          </div>
          <div className="fd-field">
            <label htmlFor="shift-end-time">End time <span className="fd-required">*</span></label>
            <input className="fd-input" id="shift-end-time" name="endTime" type="time" value={endTime}
              required={!dayOff} disabled={dayOff}
              onChange={(event) => setEndTime(event.target.value)} />
          </div>
        </div>
        <label className="ehr-checkbox-field" htmlFor="shift-day-off">
          <input id="shift-day-off" name="dayOff" type="checkbox" checked={dayOff}
            onChange={(event) => setDayOff(event.target.checked)} />
          <span>Mark this as a day off</span>
        </label>
        <div className="fd-form-actions">
          <Link className="fd-control" to="/employees-and-hr/shifts-and-work-schedule">Cancel</Link>
          <button className="fd-control fd-primary" type="submit" disabled={pending || !employeeId}>{editingShift ? "Save changes" : "Save shift"}</button>
        </div>
      </form>
    </div>
  );
}
