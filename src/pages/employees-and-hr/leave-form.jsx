import "../../styles/pages/employees-and-hr/leave-form.css";
import React, { useState } from "react";
import { Check, X } from "lucide-react";

export const route = "/employees-and-hr/leave-form";
export const category = "Employees & HR";
export const title = "Leave Form";

function LeaveForm() {
  const fields = [
  {
    "label": "Employee",
    "type": "select",
    "options": [
      "Ayesha Khan",
      "Bilal Ahmed",
      "Sara Malik",
      "Omar Farooq"
    ],
    "required": true
  },
  {
    "label": "Leave type",
    "type": "select",
    "options": [
      "Annual",
      "Sick",
      "Personal",
      "Unpaid"
    ],
    "required": true
  },
  {
    "label": "Start date",
    "type": "date",
    "required": true
  },
  {
    "label": "End date",
    "type": "date",
    "required": true
  },
  {
    "label": "Days requested",
    "type": "number",
    "placeholder": "1",
    "required": true
  },
  {
    "label": "Reason for leave",
    "type": "textarea",
    "placeholder": "Add a short reason",
    "required": true
  },
  {
    "label": "Approval status",
    "type": "select",
    "options": [
      "Pending",
      "Declined"
    ]
  }
];
  const [notice, setNotice] = useState("");

  function submit(event) {
    event.preventDefault();
    setNotice("Preview only. No leave request was saved.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Record an employee leave request and confirm availability before approval.</p></div></div>
      <section className="panel form-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">LEAVE REQUEST</span><h2>Employee availability</h2><p>New requests remain pending until an authorized user reviews them.</p></div><span className="form-step"><span>1</span> Details</span></div>
        <form onSubmit={submit}>
          <div className="form-grid">{fields.map((item) => <Field key={item.label} {...item} />)}</div>
          <div className="leave-booking-warning">Before approving leave, resolve all overlapping future bookings. Fixed salary is not deducted for leave or attendance.</div>
          <div className="form-footer"><span>Approval is unavailable until booking conflicts are resolved.</span><div><button className="button button-quiet" type="reset">Clear form</button><button className="button button-primary" type="submit"><Check size={16} /> Save request</button></div></div>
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

export default LeaveForm;
