import { useTableFilters } from "../../components/useTableFilters";
import { TABLE_PAGE_SIZE } from "../../components/tablePagination";
import DetailTable from "../../components/DetailTable.jsx";
import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { formatFinanceDate, formatFinanceTimestamp, formatMoney, financeLabel } from "./financeAndReportsData.js";
import { useFinanceData } from "./financeApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";


export default function ExpenseDetailPage() {
  const { expenseId } = useParams();
  const result = useFinanceData(`/expenses/${expenseId}`);
  const expense = result.data;
  const money = (amount, decimals) => formatMoney(amount, expense?.currency, decimals);
  const [query, setQuery] = useState("");
  const [requestedPage, setPage] = useState(1);
  const [filters, changeFilter] = useTableFilters(setPage);
  const corrections = expense?.corrections ?? [];
  const filteredCorrections = corrections.filter((item) => {
    const date = item.created_at?.slice(0, 10) ?? "";
    if ((filters.from && date < filters.from) || (filters.to && date > filters.to)) return false;
    return `${item.old_amount} ${item.new_amount} ${item.reason} ${item.actor} ${item.created_at}`
      .toLowerCase().includes(query.trim().toLowerCase());
  });
  const pageCount = Math.max(1, Math.ceil(filteredCorrections.length / TABLE_PAGE_SIZE));
  const page = Math.min(requestedPage, pageCount);
  const offset = (page - 1) * TABLE_PAGE_SIZE;
  const rows = filteredCorrections.slice(offset, offset + TABLE_PAGE_SIZE);

  return (
    <div className="fd-dashboard fd-workflow-page finance-page">
      <FrontDeskHeader title="Expense details">
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>
      <Link className="fd-back-link" to="/finance-and-reports/expenses-register"><SalonIcon name="back" />Back to expenses</Link>
      <SettingsLoad compact result={result} />
      {expense && (
        <>
          <section className="fd-card fd-page-panel finance-detail-panel" aria-labelledby="expense-detail-title">
            <h2 className="fd-section-title" id="expense-detail-title">Expense details</h2>
            <div className="finance-detail-grid">
              <div className="finance-detail-field"><strong>Date</strong><span>{formatFinanceDate(expense.expense_date)}</span></div>
              <div className="finance-detail-field"><strong>Payment method</strong><span>{financeLabel(expense.payment_method)}</span></div>
              <div className="finance-detail-field"><strong>Category</strong><span>{financeLabel(expense.category)}</span></div>
              <div className="finance-detail-field"><strong>Status</strong><span>{financeLabel(expense.status)}</span></div>
              <div className="finance-detail-field"><strong>Title</strong><span>{expense.title}</span></div>
              <div className="finance-detail-field"><strong>Changed at</strong><span>{formatFinanceTimestamp(expense.updated_at)}</span></div>
              <div className="finance-detail-field"><strong>Amount</strong><span>{money(expense.amount, 2)}</span></div>
            </div>
            {expense.status === "finalized" && (
              <div className="finance-detail-actions">
                <Link className="fd-control fd-primary" to={`/finance-and-reports/expense-correction-form/${expense.id}`}>
                  <SalonIcon name="edit" />Correct amount
                </Link>
              </div>
            )}
          </section>

          <section className="fd-card fd-page-panel fd-register-panel finance-correction-history" aria-labelledby="correction-history-title">
            <header className="fd-card-heading fd-table-section-heading">
              <h2 id="correction-history-title">Correction history</h2>
            </header>
            <DetailTable title="Correction history" className="table align-middle mb-0 fd-table fd-workflow-table"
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
              </div>
              <div className="fd-table-search-tools">
                    <label className="fd-control fd-search fd-page-search">
                      <SalonIcon name="search" />
                      <input id="correction-history-search" name="correctionSearch" type="search" aria-label="Search correction history"
                        placeholder="Search..." value={query} onChange={(event) => {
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
                    <th scope="col">#</th>
                    <th scope="col">Old amount</th>
                    <th scope="col">New amount</th>
                    <th scope="col">Reason</th>
                    <th scope="col">Actor</th>
                    <th scope="col">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((correction, index) => (
                    <tr key={correction.id}>
                      <td>{offset + index + 1}</td>
                      <td>{money(correction.old_amount, 2)}</td>
                      <td>{money(correction.new_amount, 2)}</td>
                      <td>{correction.reason}</td>
                      <td>{correction.actor}</td>
                      <td>{formatFinanceTimestamp(correction.created_at)}</td>
                    </tr>
                  ))}
                  {rows.length === 0 && <tr><td colSpan={6} className="text-center">No correction history found.</td></tr>}
                </tbody>
              </DetailTable>
            <footer className="fd-table-footer finance-table-footer">
              <span aria-live="polite">{rows.length ? `Showing ${offset + 1}–${offset + rows.length} of ${filteredCorrections.length}` : "Showing 0 corrections"}</span>
              <nav className="fd-pagination d-flex" aria-label="Expense correction pages">
                <button className="fd-control" type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
                {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
                  <button key={number} className={`fd-control ${number === page ? "fd-primary" : ""}`}
                    type="button" aria-current={number === page ? "page" : undefined} onClick={() => setPage(number)}>{number}</button>
                ))}
                <button className="fd-control" type="button" disabled={page === pageCount} onClick={() => setPage(page + 1)}>Next</button>
              </nav>
            </footer>
          </section>
        </>
      )}
    </div>
  );
}
