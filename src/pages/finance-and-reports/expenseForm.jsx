import React from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { financeLabel } from "./financeAndReportsData.js";
import { useFinanceData, useFinanceSave } from "./financeApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";


export default function ExpenseFormPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const expenseId = searchParams.get("expenseId");
  const detail = useFinanceData(expenseId ? `/expenses/${expenseId}` : null);
  const options = useFinanceData("/expenses/form-options");
  const existingExpense = detail.data;
  const { save, pending } = useFinanceSave();

  function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    save(expenseId ? "patch" : "post", expenseId ? `/expenses/${expenseId}` : "/expenses",
      fields, expenseId ? "Expense updated." : "Expense saved as a draft.",
      () => navigate("/finance-and-reports/expenses-register"));
  }

  return (
    <div className="fd-dashboard fd-workflow-page finance-page">
      <FrontDeskHeader title={existingExpense ? "Edit expense" : "Add expense"}>
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>
      <Link className="fd-back-link" to="/finance-and-reports/expenses-register"><SalonIcon name="back" />Back to expenses register</Link>
      <SettingsLoad compact result={options} />
      <SettingsLoad compact result={detail} />
      {existingExpense && existingExpense.status !== "draft" && <p role="status">Only draft expenses can be edited.</p>}
      {options.data && (!expenseId || existingExpense?.status === "draft") && (
        <form key={expenseId ?? "new"} className="fd-card fd-page-panel fd-form-panel finance-form-panel" onSubmit={submit} autoComplete="off">
          <h2 className="fd-section-title">Expense details</h2>
          <div className="fd-form-grid">
            <div className="fd-field">
              <label htmlFor="expense-date">Expense date <span className="fd-required">*</span></label>
              <input className="fd-input" id="expense-date" name="expense_date" type="date" required max={options.data.business_date} defaultValue={existingExpense?.expense_date ?? options.data.business_date} />
            </div>
            <div className="fd-field floating-field si-floating-select">
              <label htmlFor="expense-category">Category <span className="fd-required">*</span></label>
              <select className="fd-input" id="expense-category" name="category" required defaultValue={existingExpense?.category ?? ""}>
                <option value="" hidden></option>
                {options.data.categories.map((expenseCategory) => <option key={expenseCategory} value={expenseCategory}>{financeLabel(expenseCategory)}</option>)}
              </select>
            </div>
            <div className="fd-field floating-field">
              <label htmlFor="expense-title">Title <span className="fd-required">*</span></label>
              <input className="fd-input" id="expense-title" name="title" type="text" required maxLength={160} defaultValue={existingExpense?.title ?? ""} placeholder=" " />
            </div>
            <div className="fd-field floating-field">
              <label htmlFor="expense-amount">Amount <span className="fd-required">*</span></label>
              <div className="finance-currency-input">
                <span>{options.data.currency}</span>
                <input className="fd-input" id="expense-amount" name="amount" type="number" min="0.01" step="0.01"
                  required defaultValue={existingExpense?.amount ?? ""} placeholder=" " />
              </div>
            </div>
            <div className="fd-field floating-field si-floating-select">
              <label htmlFor="expense-payment-method">Payment method <span className="fd-required">*</span></label>
              <select className="fd-input" id="expense-payment-method" name="payment_method" required defaultValue={existingExpense?.payment_method ?? ""}>
                <option value="" hidden></option>
                {options.data.payment_methods.map((method) => <option key={method} value={method}>{financeLabel(method)}</option>)}
              </select>
            </div>
          </div>
          <div className="fd-form-actions">
            <Link className="fd-control" to="/finance-and-reports/expenses-register">Cancel</Link>
            <button className="fd-control fd-primary" type="submit" disabled={pending}>Save expense</button>
          </div>
        </form>
      )}
    </div>
  );
}
