import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { useFinanceData, useFinanceSave } from "./financeApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";


export default function ExpenseCorrectionFormPage() {
  const { expenseId } = useParams();
  const navigate = useNavigate();
  const result = useFinanceData(`/expenses/${expenseId}`);
  const expense = result.data;
  const originalCorrection = expense?.corrections[0];
  const { save, pending } = useFinanceSave();

  function submit(event) {
    event.preventDefault();
    if (expense?.status !== "finalized") return;
    save("post", `/expenses/${expenseId}/corrections`, Object.fromEntries(new FormData(event.currentTarget)),
      "Expense amount corrected.", () => navigate(`/finance-and-reports/expense-detail/${expenseId}`));
  }

  return (
    <div className="fd-dashboard fd-workflow-page finance-page">
      <FrontDeskHeader title="Correct expense amount">
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>
      <Link className="fd-back-link" to="/finance-and-reports/expenses-register"><SalonIcon name="back" />Back to expenses register</Link>
      <SettingsLoad compact result={result} />
      {expense && expense.status !== "finalized" && <p role="status">Finalize this expense before recording a correction.</p>}
      {expense?.status === "finalized" && (
        <form className="fd-card fd-page-panel fd-form-panel finance-form-panel" onSubmit={submit} autoComplete="off">
          <h2 className="fd-section-title">Expense details</h2>
          <div className="fd-form-grid">
            <div className="fd-field floating-field">
              <label htmlFor="expense-original-amount">Original expense (read-only)</label>
              <div className="finance-currency-input is-readonly">
                <span>{expense.currency}</span>
                <input className="fd-input" id="expense-original-amount" type="text" readOnly
                  value={new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                    .format(originalCorrection?.old_amount ?? expense.amount)}  placeholder=" "/>
              </div>
            </div>
            <div className="fd-field floating-field">
              <label htmlFor="expense-current-amount">Current amount (read-only)</label>
              <div className="finance-currency-input is-readonly">
                <span>{expense.currency}</span>
                <input className="fd-input" id="expense-current-amount" type="text" readOnly
                  value={new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(expense.amount)}  placeholder=" "/>
              </div>
            </div>
            <div className="fd-field floating-field">
              <label htmlFor="expense-new-amount">New amount <span className="fd-required">*</span></label>
              <div className="finance-currency-input">
                <span>{expense.currency}</span>
                <input className="fd-input" id="expense-new-amount" name="amount" type="number" min="0.01" step="0.01"
                  required defaultValue={expense.amount}  placeholder=" "/>
              </div>
            </div>
            <div className="fd-field floating-field">
              <label htmlFor="expense-correction-reason">Reason <span className="fd-required">*</span></label>
              <textarea className="fd-input fd-textarea" id="expense-correction-reason" name="reason" required maxLength={500} placeholder=" " />
            </div>
          </div>
          <div className="fd-form-actions">
            <Link className="fd-control" to={`/finance-and-reports/expense-detail/${expense.id}`}>Cancel</Link>
            <button className="fd-control fd-primary" type="submit" disabled={pending}>Save correction</button>
          </div>
        </form>
      )}
    </div>
  );
}
