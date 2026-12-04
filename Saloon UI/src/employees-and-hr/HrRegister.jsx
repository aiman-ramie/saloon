import DetailTable from "../layout/DetailTable.jsx";
import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../layout/FrontDeskHeader.jsx";
import SalonIcon from "../layout/SalonIcon.jsx";
import { confirmAction } from "../layout/feedback.js";
import SettingsPagination from "../salon-settings/SettingsPagination.jsx";
import { useHrSave } from "./hrApi";
import { employeeRow, hrRoles, label, useHrPage } from "./hrApi";

const base = "/employees-and-hr";
const profile = (id) => `${base}/employee-profile/${id}`;
const form = (path, query = "") => `${base}/${path}-form${query ? `?${query}` : ""}`;
const dateTime = (value) => value?.replace("T", " ").slice(0, 16) ?? "—";

const screens = {
  employees: {
    title: "Employee Directory", add: "Add employee", form: "employee",
    columns: ["Employee ID", "Name", "Role", "Phone", "Status"],
    fields: (row) => [row.employeeCode, row.name, label(row.role), row.phone, row.status],
    actions: (row) => [
      ["View profile", "user", profile(row.id)],
      ["Edit profile", "edit", form("employee", `employeeId=${row.id}`)],
      row.active ? ["Deactivate", "close", null, "post", `/employees/${row.id}/deactivate`]
        : ["Activate", "check", null, "post", `/employees/${row.id}/activate`],
    ],
  },
  shifts: {
    title: "Shifts & Work Schedule", dates: true, add: "Assign shift", form: "shift",
    columns: ["Employee", "Date", "Starts", "Ends", "Status"],
    fields: (row) => [row.employee_name, row.business_date, row.start_time?.slice(0, 5) ?? "—", row.end_time?.slice(0, 5) ?? "—", row.is_day_off ? "Day off" : "Scheduled"],
    actions: (row) => [
      ["Edit shift", "edit", form("shift", `shiftId=${row.id}`)],
      ...(!row.is_day_off ? [["Mark day off", "calendarCheck", null, "patch", `/shifts/${row.id}`, {
        employee_id: row.employee_id, business_date: row.business_date, is_day_off: true,
      }]] : []),
    ],
  },
  attendance: {
    title: "Attendance Register", add: "Mark attendance", form: "attendance", statuses: ["present", "late", "absent", "leave"], dates: true,
    columns: ["No.", "Employee", "Date", "Status", "Notes"],
    fields: (row, number) => [number, row.employee_name, row.business_date, label(row.status), row.notes ?? "—"],
    actions: (row) => [["Edit status", "edit", form("attendance", `attendanceId=${row.id}`)]],
  },
  leaves: {
    title: "Leaves & Availability", add: "Add leave", form: "leave", statuses: ["pending", "approved", "rejected", "cancelled"], dates: true,
    columns: ["Employee", "Starts", "Ends", "Status"],
    fields: (row) => [row.employee_name, dateTime(row.starts_at), dateTime(row.ends_at), label(row.status)],
    actions: (row) => [
      ...(row.status === "pending" ? [
        ["Edit leave", "edit", form("leave", `leaveId=${row.id}`)],
        ["Approve leave", "check", null, "post", `/leaves/${row.id}/approve`],
      ] : []),
      ...(["pending", "approved"].includes(row.status) ? [["Cancel leave", "close", null, "post", `/leaves/${row.id}/cancel`]] : []),
    ],
  },

};

function EmployeeMetrics({ data }) {
  const metrics = data?.metrics;
  return (
    <div className="ehr-overview">
      <section className="ehr-stat-grid" aria-label="Employee summary">
        {[["Employees", "employees"], ["Working today", "working_today"], ["On leave", "on_leave"], ["Scheduled", "scheduled"]].map(([name, key]) => (
          <article className="fd-card ehr-stat-card" key={key}><span>{name}</span><strong>{metrics?.[key] ?? "—"}</strong></article>
        ))}
      </section>
      <section className="fd-card ehr-role-card">
        <h2>Staff-role distribution</h2>
        {hrRoles.map((role) => {
          const count = Number(data?.role_chart.find((entry) => entry.role === role)?.employee_count ?? 0);
          const percent = metrics?.employees ? Math.round(count / metrics.employees * 100) : 0;
          return <div className="ehr-role-row" key={role}><span>{label(role)}</span>
            <div className="ehr-role-track" aria-hidden="true"><span className="ehr-role-fill" style={{ width: `${percent}%` }} /></div>
            <strong>{count} ({percent}%)</strong>
          </div>;
        })}
      </section>
    </div>
  );
}

export default function HrRegister({ screen }) {
  const config = screens[screen];
  const [params] = useSearchParams();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({});
  const employeeId = params.get("employeeId");
  const result = useHrPage(`/${screen}`, query, page, {
    ...(employeeId && { employee_id: employeeId }), ...filters,
  });
  const directory = screen === "employees";
  const attendance = screen === "attendance";
  const addPath = form(config.form, employeeId ? `employeeId=${employeeId}` : "");
  const pagination = directory ? result.data?.employees : result.data;
  const { save, pending } = useHrSave();

  function filter(key, value) {
    setFilters((previous) => {
      const updated = { ...previous };
      if (value) updated[key] = value;
      else delete updated[key];
      if (key === "from" && updated.to && updated.to < value) delete updated.to;
      return updated;
    });
    setPage(1);
  }

  async function runAction(event, action, row) {
    event.currentTarget.closest("[popover]")?.hidePopover();
    const [name, , , method, path, payload] = action;
    if (pending || !await confirmAction({ title: `${name}?`, message: row.name ?? row.employee_name, confirmLabel: name })) return;
    await save(method, path, payload, "Changes saved.", result.refresh);
  }

  return (
    <div className="fd-dashboard fd-workflow-page ehr-page">
      <FrontDeskHeader title={config.title} quickPagesAction={attendance && (
        <Link className="fd-control fd-primary" to={addPath}>
          <SalonIcon name="calendarCheck" />Mark attendance
        </Link>
      )} />
      {directory && <EmployeeMetrics data={result.data} />}
      <section className="fd-card fd-page-panel fd-register-panel ehr-register-panel" aria-label={config.title}>
        <header className="fd-card-heading fd-table-section-heading">
          <h2>{config.title}</h2>
        </header>
        <DetailTable title={config.title} result={result} className="table align-middle mb-0 fd-table fd-workflow-table ehr-table"
          toolbar={(downloadControls) => (
            <div className="fd-register-toolbar fd-table-toolbar">
            {!attendance && <Link className="fd-control fd-primary" to={addPath}>
              <SalonIcon name="plus" />{config.add}
            </Link>}
            {directory && <>
              <label className="fd-control fd-select" htmlFor="employee-role-filter">
                <span aria-hidden="true">Role: {filters.role ? label(filters.role) : "All"}</span>
                <SalonIcon name="down" />
                <select id="employee-role-filter" aria-label="Filter by role" value={filters.role ?? ""}
                  onChange={(event) => filter("role", event.target.value)}>
                  <option value="">All roles</option>
                  {hrRoles.map((role) => <option key={role} value={role}>{label(role)}</option>)}
                </select>
              </label>
              <label className="fd-control fd-select" htmlFor="employee-status-filter">
                <span aria-hidden="true">Status: {filters.active === "1" ? "Active" : filters.active === "0" ? "Inactive" : "All"}</span>
                <SalonIcon name="down" />
                <select id="employee-status-filter" aria-label="Filter by status" value={filters.active ?? ""}
                  onChange={(event) => filter("active", event.target.value)}>
                  <option value="">All statuses</option>
                  <option value="1">Active</option>
                  <option value="0">Inactive</option>
                </select>
              </label>
            </>}
            {config.dates && ["from", "to"].map((key) => {
              const value = filters[key] ?? "";
              const caption = key === "from" ? "From" : "To";
              const formatted = value ? new Intl.DateTimeFormat(undefined, {
                month: "short", day: "numeric", year: "numeric",
              }).format(new Date(`${value}T12:00:00`)) : "Any date";
              return (
                <div className="d-inline-flex align-items-center gap-1" key={key}>
                  <label className="fd-control fd-select fd-date m-0" htmlFor={`hr-date-${key}`}>
                    <SalonIcon name="calendar" />
                    <span aria-hidden="true">{caption}: {formatted}</span>
                    <SalonIcon name="down" />
                    <input id={`hr-date-${key}`} type="date" aria-label={`${caption} date`}
                      min={key === "to" ? filters.from : undefined} max={key === "from" ? filters.to : undefined}
                      value={value} onChange={(event) => filter(key, event.target.value)} />
                  </label>
                  {value && <button className="fd-control fd-icon-control" type="button"
                    aria-label={`Clear ${key} date`} title={`Clear ${key} date`} onClick={() => filter(key, "")}>
                    <SalonIcon name="close" />
                  </button>}
                </div>
              );
            })}
            {screen === "shifts" && (
              <select className="fd-control fd-detail-filter" aria-label="All shift statuses" value={filters.is_day_off ?? ""} onChange={(event) => filter("is_day_off", event.target.value)}>
                  <option value="">All shift statuses</option>
                  <option value="0">Scheduled</option>
                  <option value="1">Day off</option>
                </select>
            )}
            {config.statuses && (
              <label className="fd-control fd-select" htmlFor="hr-status-filter">
                <span aria-hidden="true">Status: {filters.status ? label(filters.status) : "All"}</span>
                <SalonIcon name="down" />
                <select id="hr-status-filter" aria-label="Filter by status" value={filters.status ?? ""}
                  onChange={(event) => filter("status", event.target.value)}>
                  <option value="">All statuses</option>
                  {config.statuses.map((status) => <option key={status} value={status}>{label(status)}</option>)}
                </select>
              </label>
            )}
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search"><SalonIcon name="search" />
                  <input type="search" aria-label="Search employees" placeholder="Search employees…" maxLength={120}
                    value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
                </label>
                <div className="fd-table-filter-exports">{downloadControls}</div>
              </div>
            </div>
          )}>
          <thead><tr>{[...config.columns, "Actions"].map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead>
          <tbody>
            {pagination?.data.map((record, index) => {
              const row = directory ? employeeRow(record) : record;
              const actions = config.actions(row);
              const menuId = `hr-${screen}-actions-${row.id}`;
              return <tr key={row.id}>
                {config.fields(row, pagination.from + index).map((value, column) => (
                  <td key={config.columns[column]}>{config.columns[column] === "Status"
                    ? <span className={`fd-badge ${["Active", "Present", "Scheduled", "Approved"].includes(value) ? "fd-green"
                      : ["Absent", "Cancelled", "Rejected", "Day off"].includes(value) ? "fd-red" : "fd-neutral"}`}>{value}</span>
                    : value}</td>
                ))}
                <td className="fd-row-action-cell">
                  {actions.length > 0 && <>
                    <button className="appointment-row-action" type="button" aria-label={`Actions for ${row.name ?? row.employee_name}`}
                      popovertarget={menuId} onClick={(event) => {
                        const bounds = event.currentTarget.getBoundingClientRect();
                        const menu = document.getElementById(menuId);
                        const height = actions.length * 34 + 12;
                        menu.style.setProperty("--action-right", `${window.innerWidth - bounds.right}px`);
                        menu.style.setProperty("--action-top", `${Math.min(bounds.bottom + 4, Math.max(4, window.innerHeight - height))}px`);
                      }}>•••</button>
                    <div className="appointment-row-actions" id={menuId} popover="auto">
                      {actions.map((action) => {
                        const [name, icon, href] = action;
                        return href ? <Link key={name} to={href}><SalonIcon name={icon} size={16} />{name}</Link>
                          : <button key={name} type="button" disabled={pending} onClick={(event) => runAction(event, action, row)}><SalonIcon name={icon} size={16} />{name}</button>;
                      })}
                    </div>
                  </>}
                  {!actions.length && "—"}
                </td>
              </tr>;
            })}
            {pagination && !pagination.data.length && <tr><td colSpan={config.columns.length + 1} className="text-center">No matching records.</td></tr>}
          </tbody>
        </DetailTable>
        <SettingsPagination loading={result.loading || result.refreshing || result.searching || result.filtering} pagination={pagination} onPage={setPage} label="records" />
      </section>
    </div>
  );
}
