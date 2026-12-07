import { TABLE_PAGE_SIZE } from "../../components/tablePagination";
import DetailTable from "../../components/DetailTable.jsx";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { formatFinanceDate, formatMoney } from "./financeAndReportsData.js";
import { useFinanceData } from "./financeApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import SettingsPagination from "../../components/SettingsPagination.jsx";


export default function SalesCollectionsReportPage() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [comparePeriods, setComparePeriods] = useState(false);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const options = useFinanceData("/expenses/form-options");
  const result = useFinanceData("/reports/sales-and-collections", {
    from: startDate, to: endDate, payment_method: paymentMethod, compare: comparePeriods ? 1 : 0,
    search: query.trim(), per_page: TABLE_PAGE_SIZE, invoice_page: page,
  });
  const stats = result.data?.metrics;
  const comparison = result.data?.comparison;
  const money = (amount) => formatMoney(amount, options.data?.currency);
  const rows = result.data?.invoices?.data ?? [];
  const invoicedTotal = stats?.invoiced_total;
  const collectedTotal = stats?.net_collected;
  const refundedTotal = stats?.refunded;
  return (
    <div className="fd-dashboard fd-workflow-page finance-page">
      <FrontDeskHeader title="Sales & Collections Report">
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>
      <SettingsLoad compact result={options} />


      <section className="finance-kpi-grid finance-sales-kpis" aria-label="Sales totals">
        <article className="fd-card finance-kpi-card"><h2>Invoiced</h2><strong>{money(invoicedTotal)}</strong></article>
        <article className="fd-card finance-kpi-card"><h2>Net collected</h2><strong>{money(collectedTotal)}</strong></article>
        <article className="fd-card finance-kpi-card"><h2>Refunded</h2><strong>{money(refundedTotal)}</strong></article>
      </section>

      <section className="fd-card fd-page-panel fd-register-panel" aria-label="Sales and collections">
        <header className="fd-card-heading fd-table-section-heading">
          <h2>Sales and collections</h2>
        </header>
        <section className="finance-filter-panel fd-table-filter-group" aria-label="Sales report filters">
          <div className="fd-field">
            <label htmlFor="sales-start-date">Date range</label>
            <input className="fd-input" id="sales-start-date" name="startDate" type="date" value={startDate || (options.data?.business_date ? `${options.data.business_date.slice(0, 7)}-01` : "")}
              onChange={(event) => { setStartDate(event.target.value); setPage(1); }} />
          </div>
          <div className="fd-field">
            <label htmlFor="sales-end-date">To</label>
            <input className="fd-input" id="sales-end-date" name="endDate" type="date" value={endDate || options.data?.business_date || ""}
              onChange={(event) => { setEndDate(event.target.value); setPage(1); }} />
          </div>
          <div className="fd-field">
            <label htmlFor="sales-payment-method">Payment method</label>
            <select className="fd-input" id="sales-payment-method" name="paymentMethod" value={paymentMethod}
              onChange={(event) => { setPaymentMethod(event.target.value); setPage(1); }}>
              <option value="">All payment methods</option>
              <option value="cash">Cash</option>
              <option value="bank_transfer">Bank transfer</option>
            </select>
          </div>
          <label className="finance-compare-toggle" htmlFor="sales-compare">
            <input id="sales-compare" name="comparePeriods" type="checkbox" checked={comparePeriods}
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
        <DetailTable title="Sales and collections" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <div className="fd-register-toolbar fd-table-toolbar">
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input id="sales-search" name="salesSearch" type="search" aria-label="Search sales report"
                    placeholder="Search invoices, customer, or amount" value={query} onChange={(event) => {
                      setQuery(event.target.value);
                      setPage(1);
                    }} />
                </label>
                <div className="fd-table-filter-exports">{downloadControls}</div>
              </div>
            </div>
          )}>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Invoiced</th>
              <th scope="col">Net collected</th>
              <th scope="col">Refunded</th>
              <th scope="col">Customer</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => {
              const actionId = `sales-actions-${item.id}`;
              return (
                <tr key={item.id}>
                  <td>{formatFinanceDate(item.business_date)}</td>
                  <td>{money(item.amount)}</td>
                  <td>{money(Number(item.amount) - Number(item.refunded))}</td>
                  <td>{money(item.refunded)}</td>
                  <td>{item.customer_name}</td>
                  <td className="fd-row-action-cell">
                    <button className="appointment-row-action" type="button" aria-label={`Actions for invoice on ${item.business_date}`}
                      popovertarget={actionId} onClick={(event) => {
                        const bounds = event.currentTarget.getBoundingClientRect();
                        const menu = document.getElementById(actionId);
                        menu.style.setProperty("--action-right", `${window.innerWidth - bounds.right}px`);
                        const top = bounds.bottom + 78 <= window.innerHeight ? bounds.bottom + 4 : Math.max(4, bounds.top - 78);
                        menu.style.setProperty("--action-top", `${top}px`);
                      }}>•••</button>
                    <div className="appointment-row-actions" id={actionId} popover="auto">
                      <Link to={`/front-desk-and-customers/service-ticket-and-checkout?ticket=${item.ticket_id}`}><SalonIcon name="receipt" size={16} />View invoice</Link>
                      <Link to={`/front-desk-and-customers/customer-history/${item.customer_id}`}><SalonIcon name="user" size={16} />Open customer</Link>
                    </div>
                  </td>
                </tr>
              );
            })}
            {result.data && rows.length === 0 && <tr><td colSpan={6} className="text-center">No sales match your search.</td></tr>}
          </tbody>
        </DetailTable>
        <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} frontDesk pagination={result.data?.invoices} onPage={setPage} label="invoices" />
      </section>
    </div>
  );
}
