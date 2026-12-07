import { TABLE_PAGE_SIZE } from "../../components/tablePagination";
import DetailTable from "../../components/DetailTable.jsx";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { formatFinanceDate, formatMoney, financeDailyRow } from "./financeAndReportsData.js";
import { useFinanceData } from "./financeApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import SettingsPagination from "../../components/SettingsPagination.jsx";


export default function FinanceOverviewPage() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [comparePeriods, setComparePeriods] = useState(true);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const options = useFinanceData("/expenses/form-options");
  const result = useFinanceData("/reports/finance-overview", {
    from: startDate, to: endDate, payment_method: paymentMethod, compare: comparePeriods ? 1 : 0,
    search: query.trim(), per_page: TABLE_PAGE_SIZE, page,
  });
  const stats = result.data?.metrics;
  const comparison = result.data?.comparison;
  const money = (amount) => formatMoney(amount, options.data?.currency);
  const rows = (result.data?.finance_daily?.data ?? []).map(financeDailyRow);
  return (
    <div className="fd-dashboard fd-workflow-page finance-page">
      <FrontDeskHeader title="Finance Overview">
        <Link className="fd-control" to="/services-and-inventory/create-service">
          <SalonIcon name="scissors" />Add service
        </Link>
        <Link className="fd-control" to="/services-and-inventory/product-form">
          <SalonIcon name="box" />Add product
        </Link>
      </FrontDeskHeader>
      <SettingsLoad compact result={options} />


      <section className="finance-kpi-grid" aria-label="Finance summary">
        <article className="fd-card finance-kpi-card">
          <h2>Invoiced</h2>
          <strong>{money(stats?.invoiced_total)}</strong>
        </article>
        <article className="fd-card finance-kpi-card">
          <h2>Net collections</h2>
          <strong>{money(stats?.net_collected)}</strong>
        </article>
        <article className="fd-card finance-kpi-card">
          <h2>Finalized expenses</h2>
          <strong>{money(stats?.finalized_expenses)}</strong>
        </article>
        <article className="fd-card finance-kpi-card">
          <h2>Net inflow</h2>
          <strong>{money(stats?.net_inflow)}</strong>
        </article>
      </section>

      <section className="fd-card fd-page-panel fd-register-panel finance-summary-panel" aria-labelledby="daily-finance-summary-title">
        <header className="fd-card-heading fd-table-section-heading">
          <h2 id="daily-finance-summary-title">Daily Summary</h2>
        </header>
        <section className="finance-filter-panel fd-table-filter-group" aria-label="Finance report filters">
          <div className="fd-field">
            <label htmlFor="finance-start-date">Date range</label>
            <input className="fd-input" id="finance-start-date" name="startDate" type="date" value={startDate || (options.data?.business_date ? `${options.data.business_date.slice(0, 7)}-01` : "")}
              onChange={(event) => { setStartDate(event.target.value); setPage(1); }} />
          </div>
          <div className="fd-field">
            <label htmlFor="finance-end-date">To</label>
            <input className="fd-input" id="finance-end-date" name="endDate" type="date" value={endDate || options.data?.business_date || ""}
              onChange={(event) => { setEndDate(event.target.value); setPage(1); }} />
          </div>
          <div className="fd-field">
            <label htmlFor="finance-payment-method">Payment method</label>
            <select className="fd-input" id="finance-payment-method" name="paymentMethod" value={paymentMethod}
              onChange={(event) => { setPaymentMethod(event.target.value); setPage(1); }}>
              <option value="">All payment methods</option>
              <option value="cash">Cash</option>
              <option value="bank_transfer">Bank transfer</option>
            </select>
          </div>
          <label className="finance-compare-toggle" htmlFor="finance-compare">
            <input id="finance-compare" name="comparePeriods" type="checkbox" checked={comparePeriods}
              onChange={(event) => setComparePeriods(event.target.checked)} />
            Compare periods
          </label>
          {comparison && (
            <div className="finance-field-full">
              Previous period {formatFinanceDate(comparison.period.from)} to {formatFinanceDate(comparison.period.to)}
              {" · "}Net collections {money(comparison.metrics.net_collected)}
            </div>
          )}
        </section>
        <DetailTable title="Daily financial summary" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <header className="fd-card-heading finance-summary-heading fd-table-toolbar">
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input id="finance-summary-search" name="summarySearch" type="search" aria-label="Search daily summary"
                    placeholder="Search by date..." value={query} onChange={(event) => {
                      setQuery(event.target.value);
                      setPage(1);
                    }} />
                </label>
                <div className="fd-table-filter-exports">{downloadControls}</div>
              </div>
            </header>
          )}>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Invoiced</th>
              <th scope="col">Net collected</th>
              <th scope="col">Expenses</th>
              <th scope="col">Net inflow</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.date}>
                <td>{formatFinanceDate(item.date)}</td>
                <td>{money(item.invoiced)}</td>
                <td>{money(item.collected)}</td>
                <td>{money(item.expenses)}</td>
                <td>{money(item.netInflow)}</td>
              </tr>
            ))}
            {result.data && rows.length === 0 && <tr><td colSpan={5} className="text-center">No daily summary matches your search.</td></tr>}
          </tbody>
        </DetailTable>
        <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} frontDesk pagination={result.data?.finance_daily} onPage={setPage} label="days" />
      </section>

      <nav className="finance-quick-actions" aria-label="Finance actions">
        <Link className="fd-control" to="/finance-and-reports/sales-and-collections-report">Open sales</Link>
        <Link className="fd-control" to="/finance-and-reports/expense-form">Record expense</Link>
        <Link className="fd-control" to="/finance-and-reports/close-day">Close day</Link>
        <Link className="fd-control fd-primary" to="/finance-and-reports/financial-and-inventory-reports">View reports</Link>
      </nav>
    </div>
  );
}
