import DetailTable from "../../components/DetailTable.jsx";
import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { useHrData, useHrSave } from "./hrApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import { employeeRow, label } from "./hrApi";

const rosterStatuses = ["present", "absent", "leave"];

export default function AttendanceFormPage() {
  const [params] = useSearchParams();
  const id = params.get("attendanceId");
  const options = useHrData("/employees/options");
  const details = useHrData(id ? `/attendance/${id}` : null);
  if (!options.data) return <SettingsLoad result={options} />;
  if (id && !details.data) return <SettingsLoad result={details} />;
  return <AttendanceForm key={id ?? params.toString()} options={options.data} record={details.data} params={params} />;
}

function AttendanceForm({ options, record, params }) {
  const navigate = useNavigate();
  const employees = record
    ? [{ id: record.employee_id, name: record.employee_name, role: record.employee_role }]
    : options.employees.map(employeeRow);
  const [search, setSearch] = useState("");
  const term = search.trim().toLowerCase();
  const visibleEmployees = employees.filter((employee) =>
    [employee.name, label(employee.role), employee.employeeCode].some((value) => value?.toLowerCase().includes(term)));
  const [selections, setSelections] = useState(() => {
    if (record) return { [record.employee_id]: record.status };
    const employeeId = params.get("employeeId");
    return employees.some((employee) => String(employee.id) === employeeId) ? { [employeeId]: "present" } : {};
  });
  const { save, pending } = useHrSave();
  const requestedDate = params.get("date");
  const [date, setDate] = useState(record?.business_date ?? (/^\d{4}-\d{2}-\d{2}$/.test(requestedDate ?? "") ? requestedDate : options.today));
  const savedAttendance = useHrData(!record && date ? "/employees/options" : null, { attendance_date: date });
  const savedByEmployee = savedAttendance.data?.attendance_by_employee ?? {};
  const entries = Object.entries(selections)
    .filter(([employeeId]) => !savedByEmployee[employeeId])
    .map(([employee_id, status]) => ({ employee_id, status }));
  const canSave = entries.length > 0 && (record || savedAttendance.data);
  const status = record ? selections[record.employee_id] : null;
  const dateLabel = date && Number.isFinite(Date.parse(`${date}T12:00:00`)) ? new Intl.DateTimeFormat(undefined, {
    month: "short", day: "numeric", year: "numeric",
  }).format(new Date(`${date}T12:00:00`)) : "Select date";

  function submit(event) {
    event.preventDefault();
    if (!canSave || pending) return;
    void save(record ? "patch" : "post", record ? `/attendance/${record.id}` : "/attendance/bulk",
      record ? { employee_id: record.employee_id, business_date: record.business_date, status } : { entries, business_date: date },
      record ? "Attendance updated." : `Attendance saved for ${entries.length} ${entries.length === 1 ? "employee" : "employees"}.`,
      () => navigate("/employees-and-hr/attendance-register", { replace: true }));
  }

  return (
    <div className="fd-dashboard fd-workflow-page ehr-page">
      <FrontDeskHeader title={record ? "Edit attendance" : "Mark attendance"}>
        <Link className="fd-control" to="/services-and-inventory/create-service">
          <SalonIcon name="scissors" />Add service
        </Link>
        <Link className="fd-control" to="/services-and-inventory/product-form">
          <SalonIcon name="box" />Add inventory
        </Link>
      </FrontDeskHeader>
      <Link className="fd-back-link" to="/employees-and-hr/attendance-register">
        <SalonIcon name="back" />Back to attendance register
      </Link>
      <form className="fd-card fd-page-panel fd-form-panel" onSubmit={submit}>
        <header className="fd-card-heading fd-table-section-heading"><h2>Attendance details</h2></header>
        <fieldset aria-label="Employee attendance">
          {record && status === "late" && <p>Current status: Late. Choose a checkbox to change it.</p>}
          <DetailTable title="Employee attendance" result={savedAttendance} className="table align-middle mb-0 fd-table"
            toolbar={(downloadControls) => (
              <div className="fd-register-toolbar fd-table-toolbar">
                {!record && <div className="fd-field">
                <label htmlFor="attendance-date">Business date <span className="fd-required">*</span></label>
                <label className="fd-control fd-select fd-date ehr-attendance-date m-0 w-100" htmlFor="attendance-date">
                  <SalonIcon name="calendar" />
                  <span aria-hidden="true">{dateLabel}</span>
                  <SalonIcon name="down" />
                  <input id="attendance-date" name="business_date" type="date" aria-label="Business date"
                    max={options.today} value={date} required onChange={(event) => {
                      setDate(event.target.value);
                      setSelections({});
                    }} />
                </label>
                </div>}
                <div className="fd-table-search-tools">
                  {!record && <label className="fd-control fd-search fd-page-search">
                    <SalonIcon name="search" />
                    <input type="search" aria-label="Search employees" placeholder="Search employees…" value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }} />
                  </label>}
                  <div className="fd-table-filter-exports">{downloadControls}</div>
                </div>
              </div>
            )}>
            <thead><tr>
              <th scope="col">Employee</th><th scope="col">Role</th>
              {rosterStatuses.map((value) => <th scope="col" className="text-center" key={value}>{label(value)}</th>)}
            </tr></thead>
            <tbody>
              {visibleEmployees.map((employee) => <tr key={employee.id}>
                <td>
                  {employee.name}
                  {savedByEmployee[employee.id] && (
                    <Link data-export-omit className="fd-table-link ms-2" to={`/employees-and-hr/attendance-form?attendanceId=${savedByEmployee[employee.id].id}`}>
                      {savedByEmployee[employee.id].status === "late" ? "Edit (Late)" : "Edit"}
                    </Link>
                  )}
                </td><td>{label(employee.role)}</td>
                {rosterStatuses.map((value) => <td className="text-center" key={value}
                  data-export-value={(savedByEmployee[employee.id]?.status ?? record?.status) === value
                    ? "Yes"
                    : value === "present" && (savedByEmployee[employee.id]?.status ?? record?.status) === "late" ? "Late" : ""}>
                  <input className="form-check-input m-0" type="checkbox" aria-label={`${employee.name}: ${label(value)}`}
                    disabled={pending || (!record && !savedAttendance.data) || Boolean(savedByEmployee[employee.id])}
                    checked={(savedByEmployee[employee.id]?.status ?? selections[employee.id]) === value} onChange={(event) => {
                      const checked = event.target.checked;
                      setSelections((previous) => {
                        const next = { ...previous };
                        if (checked) next[employee.id] = value;
                        else delete next[employee.id];
                        return next;
                      });
                    }} />
                </td>)}
              </tr>)}
              {!visibleEmployees.length && <tr><td colSpan={5}>
                {term ? "No employees match your search." : "No active employees in this branch."}
              </td></tr>}
            </tbody>
          </DetailTable>
          {!record && <p className="mt-2 mb-0" aria-live="polite">{savedAttendance.filtering ? "Updating results…" : `${entries.length} selected`}</p>}
        </fieldset>
        <div className="fd-form-actions">
          <Link className="fd-control" to="/employees-and-hr/attendance-register">Cancel</Link>
          <button className="fd-control fd-primary" type="submit" disabled={pending || !canSave}>Save attendance</button>
        </div>
      </form>
    </div>
  );
}
