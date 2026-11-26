import "../../styles/pages/finance-and-reports/expense-correction-form.css";
import React, { useState } from "react";
import { Check, X } from "lucide-react";

export const route = "/finance-and-reports/expense-correction-form";
export const category = "Finance & Reports";
export const title = "Expense Correction Form";

function ExpenseCorrectionForm() {
  const fields = [
  {
    "label": "Expense reference",
    "placeholder": "e.g. EXP-2025-0028",
    "required": true
  },
  {
    "label": "Expense description",
    "placeholder": "Enter description",
    "required": true
  },
  {
    "label": "Expense category",
    "type": "select",
    "options": [
      "Rent",
      "Utilities",
      "Salon Supplies",
      "Salaries",
      "Maintenance",
      "Other"
    ],
    "required": true
  },
  {
    "label": "Current amount (PKR)",
    "type": "number",
    "placeholder": "0.00",
    "required": true
  },
  {
    "label": "Corrected amount (PKR)",
    "type": "number",
    "placeholder": "0.00",
    "required": true
  },
  {
    "label": "Correction date",
    "type": "date",
    "required": true
  },
  {
    "label": "Payment method",
    "type": "select",
    "options": [
      "Cash",
      "Card",
      "Bank transfer"
    ]
  },
  {
    "label": "Correction reason",
    "type": "textarea",
    "placeholder": "Explain why this amount is being corrected",
    "required": true
  }
];
  const [notice, setNotice] = useState("");

  function submit(event) {
    event.preventDefault();
    setNotice("Preview only. No expense revision was saved.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Complete the details below to update this record.</p></div></div>
      <section className="panel form-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">NEW RECORD</span><h2>{title}</h2></div><span className="form-step"><span>1</span> Details</span></div>
        <form onSubmit={submit}>
          <div className="form-grid">{fields.map((item) => <Field key={item.label} {...item} />)}</div>
          <div className="form-footer"><span>Fields marked <b>*</b> are required</span><div><button className="button button-quiet" type="button" onClick={() => setNotice("Changes discarded.")}>Cancel</button><button className="button button-primary" type="submit"><Check size={16} /> Save changes</button></div></div>
        </form>
      </section>
      {notice && <div className="toast" role="status"><Check size={17} />{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}

function Field({ label, type = "text", placeholder, options, required }) {
  return (
    <label className="form-field">
      <span>{label}{required && <b> *</b>}</span>
      {type === "select" ? (
        <select required={required} defaultValue=""><option value="" disabled>Select {label.toLowerCase()}</option>{options.map((option) => <option key={option}>{option}</option>)}</select>
      ) : type === "textarea" ? (
        <textarea placeholder={placeholder} required={required} />
      ) : (
        <input type={type} placeholder={placeholder} required={required} />
      )}
    </label>
  );
}

export default ExpenseCorrectionForm;
