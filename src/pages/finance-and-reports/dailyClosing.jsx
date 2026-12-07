import { useTableFilters } from "../../components/useTableFilters";
import { TABLE_PAGE_SIZE } from "../../components/tablePagination";
import DetailTable from "../../components/DetailTable.jsx";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { formatFinanceDate, formatMoney, formatCashMovement } from "./financeAndReportsData.js";
import { useFinanceData } from "./financeApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import SettingsPagination from "../../components/SettingsPagination.jsx";


export default function DailyClosingPage() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const options = useFinanceData("/expenses/form-options");
  const businessDate = options.data?.business_date;
  const [filters, changeFilter] = useTableFilters(setPage);
  const result = useFinanceData("/daily-closings", { page, per_page: TABLE_PAGE_SIZE, search: query.trim(), ...filters });
  const latest = useFinanceData("/daily-closings", { per_page: 1 });
  const previous = latest.data?.data[0];
  const closedToday = previous?.business_date === businessDate && Boolean(businessDate);
  const preview = useFinanceData(businessDate && latest.data && !closedToday ? "/daily-closings/preview" : null,
    { business_date: businessDate });
  const overview = closedToday ? previous : preview.data;
  const rows = result.data?.data ?? [];
  const money = (amount) => formatMoney(amount, options.data?.currency, 2);
  const movement = (amount, direction) => formatCashMovement(amount, options.data?.currency, direction);

  return (
    <div className="fd-dashboard fd-workflow-page finance-page">
      <FrontDeskHeader title="Cash Reconciliation">
        <Link className="fd-control" to="/services-and-inventory/create-service">
          <SalonIcon name="scissors" />Add service
        </Link>
        <Link className="fd-control" to="/services-and-inventory/product-form">
          <SalonIcon name="box" />Add product
        </Link>
      </FrontDeskHeader>

      <SettingsLoad compact result={options} />
      <SettingsLoad compact result={latest} />
      <SettingsLoad compact result={preview} />
      <section className="fd-card fd-page-panel finance-closing-overview" aria-labelledby="cash-reconciliation-title">
        <header className="finance-section-heading">
          <h2 id="cash-reconciliation-title">Cash Reconciliation Overview</h2>
          {closedToday && <span className="fd-badge fd-green">Closed</span>}
          <p>Business date: <strong>{formatFinanceDate(businessDate, { weekday: "short", day: "2-digit", month: "short", year: "numeric" })}</strong></p>
        </header>
        <div className="finance-closing-kpis">
          <article><h3>Opening Cash</h3><strong>{money(overview?.opening_cash)}</strong></article>
          <article><h3>Cash Receipts</h3><strong>{movement(overview?.cash_payments, 1)}</strong></article>
          <article><h3>Cash Refunds</h3><strong>{movement(overview?.cash_refunds, -1)}</strong></article>
          <article><h3>Cash Expenses</h3><strong>{movement(overview?.cash_expenses, -1)}</strong></article>
          <article className="is-highlighted"><h3>Expected Cash</h3><strong>{money(overview?.expected_cash)}</strong></article>
        </div>
        <p className="finance-cash-formula">Expected cash = opening cash + cash receipts − cash refunds − cash expenses − cash salary payments.</p>
        <div className="finance-closing-actions">
          {options.data?.can_set_opening_float && <Link className="fd-control fd-primary" to="/finance-and-reports/opening-float">Set opening float</Link>}
          {!closedToday && preview.data && <Link className="fd-control" to={`/finance-and-reports/close-day?date=${businessDate}`}>Preview close</Link>}
          {previous && <Link className="fd-control" to={`/finance-and-reports/previous-close/${previous.id}`}>View previous close</Link>}
        </div>
      </section>

      <section className="fd-card fd-page-panel fd-register-panel finance-closing-history" aria-labelledby="prior-closes-title">
        <header className="fd-card-heading fd-table-section-heading">
          <h2 id="prior-closes-title">Prior closes</h2>
        </header>
        <DetailTable title="Closing history" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <header className="fd-card-heading finance-summary-heading fd-table-toolbar">
              <div className="fd-detail-filters">
                <label className="fd-control fd-detail-filter">
                  <span>From</span>
                  <input type="date" value={filters.from ?? ""} onChange={(event) => changeFilter("from", event.target.value)} />
                </label>
                <label className="fd-control fd-detail-filter">
                  <span>To</span>
                  <input type="date" value={filters.to ?? ""} onChange={(event) => changeFilter("to", event.target.value)} />
                </label>
                <select className="fd-control fd-detail-filter" aria-label="All cash variances" value={filters.variance ?? ""} onChange={(event) => changeFilter("variance", event.target.value)}>
                  <option value="">All cash variances</option>
                  <option value="balanced">Balanced</option>
                  <option value="short">Short</option>
                  <option value="over">Over</option>
                </select>
              </div>
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input id="prior-close-search" name="priorCloseSearch" type="search" aria-label="Search prior closes"
                    placeholder="Search prior closes..." value={query} onChange={(event) => {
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
              <th scope="col">Expected Cash</th>
              <th scope="col">Counted Cash</th>
              <th scope="col">Variance</th>
              <th scope="col">Closed By</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((closing) => {
              const actionId = `close-actions-${closing.id}`;
              return (
                <tr key={closing.id}>
                  <td>{formatFinanceDate(closing.business_date, { weekday: "short", day: "2-digit", month: "short", year: "numeric" })}</td>
                  <td>{money(closing.expected_cash, 2)}</td>
                  <td>{money(closing.counted_cash, 2)}</td>
                  <td className={Number(closing.variance) === 0 ? "" : closing.variance < 0 ? "finance-negative" : "finance-positive"}>
                    {money(closing.variance, 2)}
                  </td>
                  <td>{closing.actor}</td>
                  <td className="fd-row-action-cell">
                    <button className="appointment-row-action" type="button" aria-label={`Actions for close on ${closing.business_date}`}
                      popovertarget={actionId} onClick={(event) => {
                        const bounds = event.currentTarget.getBoundingClientRect();
                        const menu = document.getElementById(actionId);
                        menu.style.setProperty("--action-right", `${window.innerWidth - bounds.right}px`);
                        const top = bounds.bottom + 42 <= window.innerHeight ? bounds.bottom + 4 : Math.max(4, bounds.top - 42);
                        menu.style.setProperty("--action-top", `${top}px`);
                      }}>•••</button>
                    <div className="appointment-row-actions" id={actionId} popover="auto">
                      <Link to={`/finance-and-reports/previous-close/${closing.id}`}>
                        <SalonIcon name="receipt" size={16} />View details
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
            {result.data && rows.length === 0 && <tr><td colSpan={6} className="text-center">No prior closes match your search.</td></tr>}
          </tbody>
        </DetailTable>
        <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} frontDesk pagination={result.data} onPage={setPage} label="closes" />
      </section>
    </div>
  );
}
