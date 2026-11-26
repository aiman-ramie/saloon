import "../../styles/pages/finance-and-reports/close-day-form.css";
import React, { useMemo, useState } from "react";
import { ArrowLeft, CalendarDays, Check, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const route = "/finance-and-reports/close-day-form";
export const category = "Finance & Reports";
export const title = "Close Day Form";

function CloseDayForm() {
  const navigate = useNavigate();
  const [countedCash, setCountedCash] = useState("86750.00");
  const [notes, setNotes] = useState("Matched after recount. MinorCard settlement via bank (not in cash).");
  const [notice, setNotice] = useState("");

  const variance = useMemo(
    () => (Number(countedCash || 0) - 86750).toFixed(2),
    [countedCash],
  );

  function confirmClose(event) {
    event.preventDefault();
    setNotice("Day closed successfully.");
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">{category}</div>
          <h1>Close day</h1>
          <button className="back-link" type="button" onClick={() => navigate("/finance-and-reports/daily-closing")}>
            <ArrowLeft size={16} /> Back to daily closing
          </button>
        </div>
      </div>

      <form className="close-day-layout" onSubmit={confirmClose}>
        <section className="panel close-day-card">
          <div className="close-day-card-heading"><h2>Close day details</h2></div>
          <div className="close-day-card-body">
            <div className="form-grid">
              <label className="form-field">
                <span>Business date <b>*</b></span>
                <span className="date-input"><input type="text" defaultValue="29 Jan 2025" required /><CalendarDays size={18} /></span>
              </label>
              <label className="form-field">
                <span>Counted cash (PKR) <b>*</b></span>
                <span className="currency-input"><b>PKR</b><input aria-label="Counted cash" type="number" min="0" step="0.01" value={countedCash} onChange={(event) => setCountedCash(event.target.value)} required /></span>
              </label>
              <label className="form-field close-day-notes">
                <span>Closing notes <b>*</b></span>
                <textarea value={notes} onChange={(event) => setNotes(event.target.value)} required />
              </label>
            </div>
          </div>
        </section>

        <section className="panel close-day-card">
          <div className="close-day-card-heading"><h2>Preview</h2></div>
          <div className="close-day-card-body close-day-preview">
            <label className="form-field">
              <span>Expected cash (PKR)</span>
              <span className="currency-input"><b>PKR</b><input type="text" value="86,750.00" readOnly /></span>
            </label>
            <label className="form-field">
              <span>Variance (PKR)</span>
              <span className="currency-input"><b>PKR</b><input type="text" value={variance} readOnly /></span>
            </label>
          </div>
        </section>

        <div className="close-day-actions">
          <button className="button button-outline" type="button" onClick={() => navigate("/finance-and-reports/daily-closing")}>Cancel</button>
          <button className="button button-primary" type="submit"><Check size={16} /> Confirm close</button>
        </div>
      </form>

      {notice && <div className="toast" role="status"><Check size={17} />{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}

export default CloseDayForm;
