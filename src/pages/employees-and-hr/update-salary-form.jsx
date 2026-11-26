import "../../styles/pages/employees-and-hr/update-salary-form.css";
import React, { useState } from "react";
import { Check, X } from "lucide-react";

export const route = "/employees-and-hr/update-salary-form";
export const category = "Employees & HR";
export const title = "Update Salary Form";

function UpdateSalaryForm() {
  const fields = [
  {
    "label": "Employee",
    "type": "select",
    "options": [
      "Ayesha Khan",
      "Bilal Ahmed",
      "Sara Malik"
    ],
    "required": true
  },
  {
    "label": "Current monthly salary (PKR)",
    "type": "number",
    "placeholder": "0.00",
    "required": true
  },
  {
    "label": "New monthly salary (PKR)",
    "type": "number",
    "placeholder": "0.00",
    "required": true
  },
  {
    "label": "Effective date",
    "type": "date",
    "required": true
  },
  {
    "label": "Reason for change",
    "type": "textarea",
    "placeholder": "Add a reason for the salary update",
    "required": true
  }
];
  const [notice, setNotice] = useState("");

  function submit(event) {
    event.preventDefault();
    setNotice("Preview only. No salary history was updated.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Set a new fixed salary with an effective date; past salary records remain unchanged.</p></div></div>
      <section className="panel form-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">SALARY HISTORY</span><h2>Update fixed monthly salary</h2><p>Effective-date change for future salary periods only.</p></div><span className="form-step"><span>1</span> Details</span></div>
        <form onSubmit={submit}>
          <div className="form-grid">{fields.map((item) => <Field key={item.label} {...item} />)}</div>
          <div className="form-footer"><span>Attendance and leave do not change fixed salary.</span><div><button className="button button-quiet" type="reset">Clear form</button><button className="button button-primary" type="submit"><Check size={16} /> Save salary change</button></div></div>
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
        <input type={type} placeholder={placeholder} required={required} min={type === "number" ? "0" : undefined} step={type === "number" ? "1" : undefined} />
      )}
    </label>
  );
}

export default UpdateSalaryForm;
