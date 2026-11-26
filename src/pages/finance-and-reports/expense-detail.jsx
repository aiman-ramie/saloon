import "../../styles/pages/finance-and-reports/expense-detail.css";
import React, { useState } from "react";
import { ArrowLeft, Check, Pencil, Trash2, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const route = "/finance-and-reports/expense-detail";
export const category = "Finance & Reports";
export const title = "Expense Detail";

function ExpenseDetail() {
  const navigate = useNavigate();
  const [notice, setNotice] = useState("");

  function notify(message) {
    setNotice(message);
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">{category}</div>
          <h1>{title}</h1>
          <button className="back-link" type="button" onClick={() => navigate("/finance-and-reports/expenses-register")}>
            <ArrowLeft size={16} /> Back to expenses register
          </button>
        </div>
      </div>

      <section className="panel expense-detail-card">
        <div className="expense-detail-banner">
          <div>
            <span className="panel-kicker">EXPENSE RECORD</span>
            <h2>Electricity Bill</h2>
            <p>EXP-2025-0028 · Recorded by Ayesha Khan</p>
          </div>
          <span className="expense-status expense-status-final">Finalized</span>
        </div>

        <div className="expense-detail-actions">
          <button className="button button-outline" type="button" onClick={() => navigate("/finance-and-reports/expense-correction-form")}><Pencil size={15} /> Correct amount</button>
          <button className="button button-danger" type="button" onClick={() => notify("Expense deletion requires administrator approval.")}><Trash2 size={15} /> Delete</button>
        </div>

        <div className="expense-detail-grid">
          <div className="expense-detail-section">
            <span className="panel-kicker">EXPENSE INFORMATION</span>
            <DetailItem label="Expense date" value="28 Jan 2025" />
            <DetailItem label="Category" value="Utilities" />
            <DetailItem label="Amount" value="PKR 8,500.00" />
            <DetailItem label="Payment method" value="Bank Transfer" />
          </div>
          <div className="expense-detail-section">
            <span className="panel-kicker">APPROVAL INFORMATION</span>
            <DetailItem label="Status" value="Finalized" />
            <DetailItem label="Recorded by" value="Ayesha Khan" />
            <DetailItem label="Recorded at" value="28 Jan 2025, 10:42 AM" />
            <DetailItem label="Reference" value="WAPDA / Jan 2025" />
          </div>
        </div>

        <div className="expense-detail-note">
          <span>Note</span>
          <p>Monthly electricity payment for the salon premises.</p>
        </div>
      </section>

      {notice && <div className="toast" role="status"><Check size={17} />{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}

function DetailItem({ label, value }) {
  return <div className="expense-detail-item"><span>{label}</span><strong>{value}</strong></div>;
}

export default ExpenseDetail;
