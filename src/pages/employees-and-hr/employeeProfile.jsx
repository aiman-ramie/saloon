import { useTableFilters } from "../../components/useTableFilters";
import DetailTable from "../../components/DetailTable.jsx";
import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { employeeRow, label, paymentRow, useHrPage } from "./hrApi";
import { useHrData } from "./hrApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import SettingsPagination from "../../components/SettingsPagination.jsx";
import { formatPrice } from "../services-and-inventory/inventoryApi";

function formatMonth(month) {
  return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" })
    .format(new Date(`${month}-01T12:00:00`));
}

function formatFullDate(date) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" })
    .format(new Date(`${date}T12:00:00`));
}

export default function EmployeeProfilePage() {
  const { employeeId } = useParams();
  const details = useHrData(`/employees/${employeeId}/profile`);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [filters, changeFilter] = useTableFilters(setPage);
  const result = useHrPage("/salary-payments", query, page, { employee_id: employeeId, ...filters });
  if (!details.data) return <SettingsLoad result={details} />;
  const employee = employeeRow({ ...details.data.employee, fixed_monthly_salary: details.data.fixed_monthly_salary });
  const rows = (result.data?.data ?? []).map(paymentRow);
  const currency = details.data.currency;

  return (
    <div className="fd-dashboard fd-workflow-page ehr-page">
      <FrontDeskHeader title="Employee details">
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

      <section className="fd-card fd-page-panel ehr-profile-card" aria-labelledby="employee-profile-name">
        <div className="ehr-profile-banner">
          <h2 id="employee-profile-name">{employee.name}</h2>
          <span className="ehr-id-badge">{employee.employeeCode}</span>
          <span className={`fd-badge ${employee.status === "Active" ? "fd-green" : "fd-neutral"}`}>{employee.status}</span>
        </div>
        <div className="ehr-profile-details">
          <article><span>Position</span><strong>{label(employee.role)}</strong></article>
          <article><span>Phone</span><strong>{employee.phone}</strong></article>
          <article><span>Joining date</span><strong>{formatFullDate(employee.joiningDate)}</strong></article>
          <article><span>Fixed salary</span><strong>{formatPrice(employee.salary, currency)}</strong></article>
        </div>
        <div className="ehr-profile-actions">
          <Link className="fd-control" to={`/employees-and-hr/employee-form?employeeId=${employee.id}`}>
            <SalonIcon name="edit" />Edit profile
          </Link>
          <Link className="fd-control" to={`/employees-and-hr/update-salary-form?employeeId=${employee.id}`}>
            <SalonIcon name="coins" />Update salary
          </Link>
          <Link className="fd-control" to={`/employees-and-hr/shifts-and-work-schedule?employeeId=${employee.id}`}>
            <SalonIcon name="calendar" />View shifts
          </Link>
          <Link className="fd-control" to={`/employees-and-hr/salary-payment-form?employeeId=${employee.id}`}>
            <SalonIcon name="receipt" />Record salary payment
          </Link>
          {employee.receptionist && (
            <Link className="fd-control" to={`/employees-and-hr/receptionist-password-form?employeeId=${employee.id}`}>
              <SalonIcon name="settings" />Reset receptionist password
            </Link>
          )}
        </div>
      </section>

      <section className="fd-card fd-page-panel fd-register-panel ehr-profile-history" aria-labelledby="employee-salary-history-title">
          <header className="fd-card-heading fd-table-section-heading">
            <h2 id="employee-salary-history-title">Salary history</h2>
          </header>
          <DetailTable title="Salary history" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
            toolbar={(downloadControls) => (
              <header className="fd-card-heading fd-table-toolbar">
                <div className="fd-detail-filters">
                <label className="fd-control fd-detail-filter">
                  <span>Salary month</span>
                  <input type="month" value={filters.salary_month ?? ""} onChange={(event) => changeFilter("salary_month", event.target.value)} />
                </label>
                <select className="fd-control fd-detail-filter" aria-label="All payment methods" value={filters.payment_method ?? ""} onChange={(event) => changeFilter("payment_method", event.target.value)}>
                  <option value="">All payment methods</option>
                  <option value="cash">Cash</option>
                  <option value="bank_transfer">Bank transfer</option>
                </select>
              </div>
              <div className="fd-table-search-tools">
                  <label className="fd-control fd-search fd-page-search">
                    <SalonIcon name="search" />
                    <input id="profile-salary-search" name="salaryHistorySearch" type="search" maxLength={120} aria-label="Search salary history"
                      placeholder="Search by salary month…" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
                  </label>
                  <div className="fd-table-filter-exports">{downloadControls}</div>
                </div>
              </header>
            )}>
            <thead>
              <tr>
                <th scope="col">Period</th>
                <th scope="col">Fixed salary</th>
                <th scope="col">Paid</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((record) => (
                <tr key={record.id}>
                  <td><Link className="fd-table-link" to={`/employees-and-hr/salary-payment-form?employeeId=${employee.id}&month=${record.month}&paymentId=${record.id}`}>{formatMonth(record.month)}</Link></td>
                  <td>{formatPrice(record.salary, currency)}</td>
                  <td>{formatPrice(record.paid, currency)}</td>
                  <td><span className="fd-badge fd-green">{record.status}</span></td>
                </tr>
              ))}
              {result.data && rows.length === 0 && <tr><td colSpan={4} className="text-center">No salary history matches your search.</td></tr>}
            </tbody>
          </DetailTable>
        <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} pagination={result.data} onPage={setPage} label="payments" />
      </section>
    </div>
  );
}
