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


export default function FinancialInventoryReportsPage() {
  const [reportType, setReportType] = useState("inventory");
  const [period, setPeriod] = useState("This Month");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [range, setRange] = useState({});
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const options = useFinanceData("/expenses/form-options");
  const inventory = reportType === "inventory";
  const today = options.data?.business_date;
  const currentMonth = today ? { from: `${today.slice(0, 7)}-01`, to: today } : {};
  let previousMonth = {};
  if (today) {
    const [year, month] = today.split("-").map(Number);
    previousMonth = {
      from: new Date(Date.UTC(year, month - 2, 1)).toISOString().slice(0, 10),
      to: new Date(Date.UTC(year, month - 1, 0)).toISOString().slice(0, 10),
    };
  }
  const draftRange = period === "Custom" ? { from: startDate, to: endDate }
    : period === "Last Month" ? previousMonth : currentMonth;
  const result = useFinanceData(inventory ? "/reports/financial-and-inventory" : "/reports/finance-overview", {
    ...range, page, per_page: TABLE_PAGE_SIZE, ...(inventory ? { search: query.trim() } : { daily_search: query.trim() }),
  });
  const pagination = inventory ? result.data?.valuation : result.data?.finance_daily;
  const rows = inventory ? pagination?.data ?? [] : (pagination?.data ?? []).map(financeDailyRow);
  const stats = result.data?.metrics;
  const money = (amount, decimals) => formatMoney(amount, options.data?.currency, decimals);

  function applyDateRange(event) {
    event.preventDefault();
    setRange(draftRange);
    setPage(1);
  }

  function renderTableToolbar(downloadControls) {
    return (
      <div className="fd-register-toolbar fd-table-toolbar">
        <div className="fd-table-search-tools">
          <label className="fd-control fd-search fd-page-search">
            <SalonIcon name="search" />
            <input id="financial-inventory-search" name="reportSearch" type="search" maxLength={120}
              aria-label={reportType === "inventory" ? "Search inventory products" : "Search financial report"}
              placeholder={reportType === "inventory" ? "Search inventory" : "Search date or amount"}
              value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
          </label>
          <div className="fd-table-filter-exports">{downloadControls}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="fd-dashboard fd-workflow-page finance-page">
      <FrontDeskHeader title="Financial & Inventory Reports">
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>
      <SettingsLoad compact result={options} />

      <div className="finance-report-tabs" role="tablist" aria-label="Financial and inventory reports">
        <button className={`fd-control${reportType === "financial" ? " fd-primary" : ""}`} type="button" role="tab"
          aria-selected={reportType === "financial"} onClick={() => { setReportType("financial"); setQuery(""); setPage(1); }}>
          Financial
        </button>
        <button className={`fd-control${reportType === "inventory" ? " fd-primary" : ""}`} type="button" role="tab"
          aria-selected={reportType === "inventory"} onClick={() => { setReportType("inventory"); setQuery(""); setPage(1); }}>
          Inventory
        </button>
      </div>


      {reportType === "inventory" ? (
        <>
          <section className="finance-kpi-grid" aria-label="Financial and inventory totals">
            <article className="fd-card finance-kpi-card"><h2>Sales posted</h2><strong>{money(stats?.invoiced_total)}</strong></article>
            <article className="fd-card finance-kpi-card"><h2>Refunds</h2><strong>{money(stats?.refunded)}</strong></article>
            <article className="fd-card finance-kpi-card"><h2>Expenses</h2><strong>{money(stats?.finalized_expenses)}</strong></article>
            <article className="fd-card finance-kpi-card"><h2>Inventory value</h2><strong>{money(stats?.inventory_value)}</strong></article>
          </section>
        </>
      ) : (
        <>
          <section className="finance-kpi-grid" aria-label="Financial report totals">
            <article className="fd-card finance-kpi-card"><h2>Invoiced</h2><strong>{money(stats?.invoiced_total)}</strong></article>
            <article className="fd-card finance-kpi-card"><h2>Net collected</h2><strong>{money(stats?.net_collected)}</strong></article>
            <article className="fd-card finance-kpi-card"><h2>Finalized expenses</h2><strong>{money(stats?.finalized_expenses)}</strong></article>
            <article className="fd-card finance-kpi-card"><h2>Net inflow</h2><strong>{money(stats?.net_inflow)}</strong></article>
          </section>
        </>
      )}

      <section className="fd-card fd-page-panel fd-register-panel finance-report-table" aria-label={reportType === "inventory" ? "Inventory valuation" : "Daily financial report"}>
        <header className="fd-card-heading fd-table-section-heading">
          <h2>{reportType === "inventory" ? "Inventory valuation" : "Daily financial summary"}</h2>
        </header>
        <form className="finance-report-period fd-table-filter-group" onSubmit={applyDateRange}>
          <div className="fd-field floating-field si-floating-select">
            <label htmlFor="report-period">Period</label>
            <select className="fd-input" id="report-period" name="period" value={period}
              onChange={(event) => {
                if (event.target.value === "Custom") {
                  setStartDate(range.from ?? currentMonth.from ?? "");
                  setEndDate(range.to ?? currentMonth.to ?? "");
                }
                setPeriod(event.target.value);
              }}>
              <option>This Month</option>
              <option>Last Month</option>
              <option>Custom</option>
            </select>
          </div>
          <div className="fd-field">
            <label htmlFor="report-start-date">From</label>
            <input className="fd-input" id="report-start-date" name="startDate" type="date" value={draftRange.from ?? ""} max={endDate || today} required={period === "Custom"} readOnly={period !== "Custom"}
              onChange={(event) => setStartDate(event.target.value)} />
          </div>
          <div className="fd-field">
            <label htmlFor="report-end-date">To</label>
            <input className="fd-input" id="report-end-date" name="endDate" type="date" value={draftRange.to ?? ""} min={startDate || undefined} max={today} required={period === "Custom"} readOnly={period !== "Custom"}
              onChange={(event) => setEndDate(event.target.value)} />
          </div>
          <button className="fd-control fd-primary" type="submit" disabled={!today}>Apply</button>
        </form>
        {reportType === "inventory" ? (
          <DetailTable title={reportType === "inventory" ? "Inventory valuation" : "Daily financial summary"} result={result} toolbar={renderTableToolbar} className="table align-middle mb-0 fd-table fd-workflow-table">
            <thead>
              <tr>
                <th scope="col">Inventory</th>
                <th scope="col">Quantity</th>
                <th scope="col">Weighted avg. unit cost</th>
                <th scope="col">Stock value</th>
                <th scope="col">Drill to source</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.product_id}>
                  <td>{item.name}</td>
                  <td>{item.as_of_qty}</td>
                  <td>{money(item.weighted_avg_unit_cost, 2)}</td>
                  <td>{money(item.stock_value)}</td>
                  <td><Link className="finance-table-link d-inline-flex align-items-center gap-2" to={`/services-and-inventory/product-detail/${item.product_id}`}><SalonIcon name="eye" size={16} />View sources</Link></td>
                </tr>
              ))}
              {result.data && rows.length === 0 && <tr><td colSpan={5} className="text-center">No inventory records match your search.</td></tr>}
            </tbody>
          </DetailTable>
        ) : (
          <DetailTable title={reportType === "inventory" ? "Inventory valuation" : "Daily financial summary"} result={result} toolbar={renderTableToolbar} className="table align-middle mb-0 fd-table fd-workflow-table">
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
              {result.data && rows.length === 0 && <tr><td colSpan={5} className="text-center">No financial records match your search.</td></tr>}
            </tbody>
          </DetailTable>
        )}
        <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} frontDesk pagination={pagination} onPage={setPage} label="records" />
      </section>
    </div>
  );
}
