import { TABLE_PAGE_SIZE } from "../../components/tablePagination";
import DetailTable from "../../components/DetailTable.jsx";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { formatMoney } from "./financeAndReportsData.js";
import { useFinanceData } from "./financeApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import SettingsPagination from "../../components/SettingsPagination.jsx";


export default function ServiceEmployeeReportsPage() {
  const [reportType, setReportType] = useState("employee");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const options = useFinanceData("/expenses/form-options");
  const result = useFinanceData("/reports/service-and-employee", { group_by: reportType, from, to, search: query.trim(), page, per_page: TABLE_PAGE_SIZE });
  const stats = result.data?.metrics;
  const project = (item) => ({
    id: item[`${reportType}_id`], name: item[`${reportType}_name`],
    units: Number(item.completed_service_units), value: item.service_value,
  });
  const pageRows = (result.data?.performance?.data ?? []).map(project);
  const money = (amount) => formatMoney(amount, options.data?.currency);

  return (
    <div className="fd-dashboard fd-workflow-page finance-page">
      <FrontDeskHeader title="Service & Employee Reports">
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>
      <SettingsLoad compact result={options} />


      <section className="finance-kpi-grid finance-sales-kpis" aria-label={`${reportType} report totals`}>
        <article className="fd-card finance-kpi-card">
          <h2>{reportType === "employee" ? "Employees with completions" : "Service types completed"}</h2>
          <strong>{result.data?.performance?.total ?? "—"}</strong>
        </article>
        <article className="fd-card finance-kpi-card">
          <h2>Completed service units</h2>
          <strong>{stats?.completed_service_units ?? "—"}</strong>
        </article>
        <article className="fd-card finance-kpi-card">
          <h2>Total service value</h2>
          <strong>{money(stats?.service_value)}</strong>
        </article>
      </section>

      <section className="fd-card fd-page-panel fd-register-panel" aria-label={`${reportType} report records`}>
        <header className="fd-card-heading fd-table-section-heading">
          <h2>{reportType === "employee" ? "Employee performance" : "Service performance"}</h2>
        </header>
        <div className="finance-report-tabs fd-table-filter-group" role="tablist" aria-label="Report type">
          <button className={`fd-control${reportType === "service" ? " fd-primary" : ""}`} type="button" role="tab"
            aria-selected={reportType === "service"} onClick={() => { setReportType("service"); setPage(1); }}>
            Service report
          </button>
          <button className={`fd-control${reportType === "employee" ? " fd-primary" : ""}`} type="button" role="tab"
            aria-selected={reportType === "employee"} onClick={() => { setReportType("employee"); setPage(1); }}>
            Employee report
          </button>
        </div>
        <DetailTable title="Service and employee performance" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <header className="fd-card-heading finance-summary-heading fd-table-toolbar">
              <div className="fd-detail-filters">
                <label className="fd-control fd-detail-filter" htmlFor="service-report-start"><span>Date range</span><input id="service-report-start" name="startDate" type="date" value={from || (options.data?.business_date ? `${options.data.business_date.slice(0, 7)}-01` : "")} onChange={(event) => { setFrom(event.target.value); setPage(1); }} /></label>
                <label className="fd-control fd-detail-filter" htmlFor="service-report-end"><span>To</span><input id="service-report-end" name="endDate" type="date" value={to || options.data?.business_date || ""} onChange={(event) => { setTo(event.target.value); setPage(1); }} /></label>
              </div>
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input id="service-employee-search" name="reportSearch" type="search"
                    aria-label={reportType === "employee" ? "Search employees" : "Search services"}
                    placeholder={reportType === "employee" ? "Search employee..." : "Search service..."}
                    value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
                </label>
                <div className="fd-table-filter-exports">{downloadControls}</div>
              </div>
            </header>
          )}>
          <thead>
            <tr>
              <th scope="col">{reportType === "employee" ? "Employee" : "Service"}</th>
              <th scope="col">Completed service units</th>
              <th scope="col">Service value</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((item) => {
              const actionId = `service-employee-actions-${reportType}-${item.id}`;
              return (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.units}</td>
                  <td>{money(item.value)}</td>
                  <td className="fd-row-action-cell">
                    <button className="appointment-row-action" type="button" aria-label={`Actions for ${item.name}`}
                      popovertarget={actionId} onClick={(event) => {
                        const bounds = event.currentTarget.getBoundingClientRect();
                        const menu = document.getElementById(actionId);
                        menu.style.setProperty("--action-right", `${window.innerWidth - bounds.right}px`);
                        const top = bounds.bottom + 78 <= window.innerHeight ? bounds.bottom + 4 : Math.max(4, bounds.top - 78);
                        menu.style.setProperty("--action-top", `${top}px`);
                      }}>•••</button>
                    <div className="appointment-row-actions" id={actionId} popover="auto">
                      {reportType === "employee" ? (
                        <>
                          <Link to={`/employees-and-hr/employee-profile/${item.id}`}><SalonIcon name="user" size={16} />Open employee</Link>
                          <Link to="/front-desk-and-customers/bookings-and-appointments"><SalonIcon name="calendar" size={16} />Open visits</Link>
                        </>
                      ) : (
                        <Link to="/services-and-inventory/service-catalog"><SalonIcon name="scissors" size={16} />Open service catalog</Link>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {result.data && pageRows.length === 0 && <tr><td colSpan={4} className="text-center">No report rows match your search.</td></tr>}
          </tbody>
        </DetailTable>
        <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} frontDesk pagination={result.data?.performance} onPage={setPage} label="records" />
      </section>
    </div>
  );
}
