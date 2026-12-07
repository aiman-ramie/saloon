import { confirmAction } from "../../components/feedback.js";
import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { formatMoney, formatCashMovement } from "./financeAndReportsData.js";
import { useFinanceData, useFinanceSave } from "./financeApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";


export default function CloseDayFormPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [date, setDate] = useState(params.get("date") ?? "");
  const [countedCash, setCountedCash] = useState("");
  const options = useFinanceData("/expenses/form-options");
  const businessDate = date || options.data?.business_date || "";
  const preview = useFinanceData(businessDate ? "/daily-closings/preview" : null,
    { business_date: businessDate, ...(countedCash !== "" ? { counted_cash: countedCash } : {}) });
  const variance = preview.data?.variance;
  const needsNotes = variance != null && Number(variance) !== 0;
  const { save, pending } = useFinanceSave();
  const money = (amount) => formatMoney(amount, options.data?.currency, 2);
  const movement = (amount, direction) => formatCashMovement(amount, options.data?.currency, direction);

  async function submit(event) {
    event.preventDefault();
    if (!preview.data || pending) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (!await confirmAction({ title: "Confirm daily close?", message: "This finalizes the cash closing for the selected date.", confirmLabel: "Close day" })) return;
    await save("post", "/daily-closings", fields, "Day closed.", (record) =>
      navigate(`/finance-and-reports/previous-close/${record.id}`));
  }

  return (
    <div className="fd-dashboard fd-workflow-page finance-page">
      <FrontDeskHeader title="Close day">
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>
      <Link className="fd-back-link" to="/finance-and-reports/daily-closing"><SalonIcon name="back" />Back to daily closing</Link>
      <SettingsLoad compact result={options} />
      <form className="fd-card fd-page-panel fd-form-panel finance-form-panel" onSubmit={submit} autoComplete="off">
        <h2 className="fd-section-title">Close day details</h2>
        <div className="fd-form-grid">
          <div className="fd-field">
            <label htmlFor="close-business-date">Business date <span className="fd-required">*</span></label>
            <input className="fd-input" id="close-business-date" name="business_date" type="date" required max={options.data?.business_date} value={businessDate}
              onChange={(event) => setDate(event.target.value)} />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="close-counted-cash">Counted cash <span className="fd-required">*</span></label>
            <div className="finance-currency-input">
              <span>{options.data?.currency ?? "—"}</span>
              <input className="fd-input" id="close-counted-cash" name="counted_cash" type="number" min="0" step="0.01"
                required value={countedCash} onChange={(event) => setCountedCash(event.target.value)}  placeholder=" "/>
            </div>
          </div>
          <div className="fd-field finance-field-full floating-field">
            <label htmlFor="close-notes">Closing notes {needsNotes && <span className="fd-required">*</span>}</label>
            <textarea className="fd-input fd-textarea" id="close-notes" name="closing_notes" maxLength={1000} required={needsNotes} placeholder=" " />
          </div>
        </div>
        <section className="finance-preview-panel" aria-labelledby="close-preview-title">
          <h2 id="close-preview-title">Cash reconciliation</h2>
          <SettingsLoad compact result={preview} />
          <dl className="finance-cash-breakdown">
            <div><dt>Opening cash</dt><dd>{money(preview.data?.opening_cash)}</dd></div>
            <div><dt>Cash receipts</dt><dd>{movement(preview.data?.cash_payments, 1)}</dd></div>
            <div><dt>Cash refunds</dt><dd>{movement(preview.data?.cash_refunds, -1)}</dd></div>
            <div><dt>Cash expenses</dt><dd>{movement(preview.data?.cash_expenses, -1)}</dd></div>
            <div><dt>Cash salary payments</dt><dd>{movement(preview.data?.cash_salary_payments, -1)}</dd></div>
          </dl>
          <div className="fd-form-grid">
            <div className="fd-field floating-field"><label htmlFor="close-expected-cash">Expected cash</label><input className="fd-input" id="close-expected-cash" type="text" readOnly value={money(preview.data?.expected_cash)} placeholder=" " /></div>
            <div className="fd-field floating-field"><label htmlFor="close-variance">Variance</label><input className="fd-input" id="close-variance" type="text" readOnly value={movement(variance, 1)} placeholder=" " /></div>
          </div>
          <p className="finance-cash-formula">Variance = counted cash − expected cash.</p>
        </section>
        <div className="fd-form-actions">
          <Link className="fd-control" to="/finance-and-reports/daily-closing">Cancel</Link>
          <button className="fd-control fd-primary" type="submit" disabled={pending || !preview.data || countedCash === ""}>Confirm close</button>
        </div>
      </form>
    </div>
  );
}
