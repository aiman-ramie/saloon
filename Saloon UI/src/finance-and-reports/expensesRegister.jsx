import { TABLE_PAGE_SIZE } from "../layout/tablePagination";
import DetailTable from "../layout/DetailTable.jsx";
import { confirmAction } from "../layout/feedback.js";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../layout/FrontDeskHeader.jsx";
import SalonIcon from "../layout/SalonIcon.jsx";
import { formatFinanceDate, formatMoney, financeLabel } from "./financeAndReportsData.js";
import { useFinanceData, useFinanceSave } from "./financeApi";
import SettingsLoad from "../salon-settings/SettingsLoad.jsx";
import SettingsPagination from "../salon-settings/SettingsPagination.jsx";


export default function ExpensesRegisterPage() {
  const [month, setMonth] = useState("");
  const [category, setCategory] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const options = useFinanceData("/expenses/form-options");
  const result = useFinanceData("/expenses", { month, category, payment_method: paymentMethod, status, search: query.trim(), page, per_page: TABLE_PAGE_SIZE });
  const { save, pending } = useFinanceSave();
  const rows = result.data?.expenses?.data ?? [];
  const metrics = result.data?.metrics;
  const categoryTotals = (result.data?.category_bars ?? []).map((item) => ({ name: financeLabel(item.category), amount: Number(item.finalized_amount) }));
  const maxCategoryAmount = Math.max(1, ...categoryTotals.map((item) => item.amount));
  const money = (amount) => formatMoney(amount, options.data?.currency, 2);

  async function finalizeExpense(expense) {
    if (await confirmAction({ title: "Finalize expense?", message: expense.title, confirmLabel: "Finalize" })) {
      await save("post", `/expenses/${expense.id}/finalize`, {}, "Expense finalized.", () => { setPage(1); result.refresh(); });
    }
  }

  async function deleteDraft(expense) {
    if (await confirmAction({ title: "Delete draft expense?", message: expense.title, confirmLabel: "Delete draft" })) {
      await save("delete", `/expenses/${expense.id}`, undefined, "Draft deleted.", () => { setPage(1); result.refresh(); });
    }
  }

  function closeMenu(event) {
    event.currentTarget.closest("[popover]")?.hidePopover();
  }

  return (
    <div className="fd-dashboard fd-workflow-page finance-page">
      <FrontDeskHeader title="Expenses Register">
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>


      <SettingsLoad compact result={options} />
      <div className="finance-expense-overview">
        <section className="finance-kpi-grid finance-expense-kpis" aria-label="Expense totals">
          <article className="fd-card finance-kpi-card"><h2>Total Expenses</h2><strong>{money(metrics?.total_amount)}</strong></article>
          <article className="fd-card finance-kpi-card"><h2>Finalized Expenses</h2><strong>{money(metrics?.finalized_amount)}</strong></article>
          <article className="fd-card finance-kpi-card"><h2>Draft Expenses</h2><strong>{money(metrics?.draft_amount)}</strong></article>
        </section>
        <section className="fd-card finance-chart-panel finance-expense-category-chart" aria-labelledby="expense-category-chart-title">
          <h2 id="expense-category-chart-title">Finalized Expenses by Category{month && ` (${month})`}</h2>
          <div className="finance-mini-column-chart" role="img" aria-label="Expense amount by category">
            {categoryTotals.map((item) => (
              <div className="finance-mini-column-group" key={item.name} aria-label={`${item.name}: ${money(item.amount)}`}>
                <strong>{money(item.amount)}</strong>
                <i style={{ height: `${(item.amount / maxCategoryAmount) * 100}%` }} />
                <span>{item.name}</span>
              </div>
            ))}
            {categoryTotals.length === 0 && <p>No expenses for the selected filters.</p>}
          </div>
        </section>
      </div>


      <section className="fd-card fd-page-panel fd-register-panel" aria-label="Expenses">
        <header className="fd-card-heading fd-table-section-heading">
          <h2>Expenses register</h2>
        </header>
        <section className="finance-expense-filters fd-table-filter-group" aria-label="Expense filters">
          <div className="fd-field">
            <label htmlFor="expense-month">Month</label>
            <input className="fd-input" id="expense-month" name="month" type="month" value={month}
              onChange={(event) => { setMonth(event.target.value); setPage(1); }} />
          </div>
          <div className="fd-field">
            <label htmlFor="expense-category-filter">Category</label>
            <select className="fd-input" id="expense-category-filter" name="category" value={category}
              onChange={(event) => { setCategory(event.target.value); setPage(1); }}>
              <option value="">All categories</option>
              {options.data?.categories.map((expenseCategory) => <option key={expenseCategory} value={expenseCategory}>{financeLabel(expenseCategory)}</option>)}
            </select>
          </div>
          <div className="fd-field">
            <label htmlFor="expense-payment-filter">Payment method</label>
            <select className="fd-input" id="expense-payment-filter" name="paymentMethod" value={paymentMethod}
              onChange={(event) => { setPaymentMethod(event.target.value); setPage(1); }}>
              <option value="">All payment methods</option>
              {options.data?.payment_methods.map((method) => <option key={method} value={method}>{financeLabel(method)}</option>)}
            </select>
          </div>
          <div className="fd-field">
            <label htmlFor="expense-status-filter">Status</label>
            <select className="fd-input" id="expense-status-filter" name="status" value={status}
              onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
              <option value="">All statuses</option>
              <option value="draft">Draft</option>
              <option value="finalized">Finalized</option>
            </select>
          </div>
        </section>
        <DetailTable title="Expenses register" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <div className="fd-register-toolbar fd-table-toolbar">
              <Link className="fd-control fd-primary" to="/finance-and-reports/expense-form"><SalonIcon name="plus" />Add expense</Link>
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input id="expense-search" name="expenseSearch" type="search" aria-label="Search expenses"
                    placeholder="Search expenses..." value={query} onChange={(event) => {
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
              <th scope="col">Expense</th>
              <th scope="col">Category</th>
              <th scope="col">Amount</th>
              <th scope="col">Payment method</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((expense) => {
              const actionId = `expense-actions-${expense.id}`;
              return (
                <tr key={expense.id}>
                  <td>{formatFinanceDate(expense.expense_date)}</td>
                  <td>{expense.title}</td>
                  <td>{financeLabel(expense.category)}</td>
                  <td>{money(expense.amount)}</td>
                  <td>{financeLabel(expense.payment_method)}</td>
                  <td><span className={`fd-badge ${expense.status === "draft" ? "finance-draft-badge" : "fd-green"}`}>{financeLabel(expense.status)}</span></td>
                  <td className="fd-row-action-cell">
                    <button className="appointment-row-action" type="button" aria-label={`Actions for ${expense.title}`}
                      popovertarget={actionId} onClick={(event) => {
                        const bounds = event.currentTarget.getBoundingClientRect();
                        const menu = document.getElementById(actionId);
                        menu.style.setProperty("--action-right", `${window.innerWidth - bounds.right}px`);
                        const menuHeight = expense.status === "draft" ? 4 * 34 + 18 : 2 * 34 + 12;
                        const top = bounds.bottom + 4 + menuHeight <= window.innerHeight
                          ? bounds.bottom + 4
                          : Math.max(4, bounds.top - menuHeight - 4);
                        menu.style.setProperty("--action-top", `${top}px`);
                      }}>•••</button>
                    <div className="appointment-row-actions" id={actionId} popover="auto">
                      <Link to={`/finance-and-reports/expense-detail/${expense.id}`}><SalonIcon name="receipt" size={16} />View details</Link>
                      {expense.status === "draft" && (
                        <>
                          <Link to={`/finance-and-reports/expense-form?expenseId=${expense.id}`}><SalonIcon name="edit" size={16} />Edit draft</Link>
                          <button type="button" disabled={pending} onClick={(event) => { finalizeExpense(expense); closeMenu(event); }}>
                            <SalonIcon name="check" size={16} />Finalize expense
                          </button>
                          <button className="finance-delete-action" type="button" disabled={pending} onClick={(event) => { deleteDraft(expense); closeMenu(event); }}>
                            <SalonIcon name="close" size={16} />Delete draft
                          </button>
                        </>
                      )}
                      {expense.status === "finalized" && (
                        <Link to={`/finance-and-reports/expense-correction-form/${expense.id}`}>
                          <SalonIcon name="edit" size={16} />Correct amount
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {result.data && rows.length === 0 && <tr><td colSpan={7} className="text-center">No expenses match your filters.</td></tr>}
          </tbody>
        </DetailTable>
        <SettingsPagination loading={result.loading || result.refreshing || result.searching || result.filtering} frontDesk pagination={result.data?.expenses} onPage={setPage} label="expenses" />
      </section>
    </div>
  );
}
