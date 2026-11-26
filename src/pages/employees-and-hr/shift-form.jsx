import "../../styles/pages/employees-and-hr/shift-form.css";
import React, { useState } from "react";
import { Check, X } from "lucide-react";

export const route = "/employees-and-hr/shift-form";
export const category = "Employees & HR";
export const title = "Shift Form";

function ShiftForm() {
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
    "label": "Day",
    "type": "select",
    "options": [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday"
    ],
    "required": true
  },
  {
    "label": "Start time",
    "type": "time",
    "required": true
  },
  {
    "label": "End time",
    "type": "time",
    "required": true
  },
  {
    "label": "Break duration (minutes)",
    "type": "number",
    "placeholder": "30"
  },
  {
    "label": "Shift type",
    "type": "select",
    "options": [
      "Opening",
      "Closing",
      "Full day"
    ]
  },
  {
    "label": "Status",
    "type": "select",
    "options": [
      "Scheduled",
      "Day off",
      "On call"
    ]
  }
];
  const [notice, setNotice] = useState("");

  function submit(event) {
    event.preventDefault();
    setNotice("Preview only. No schedule was saved.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Assign a staff shift while protecting future appointment commitments.</p></div></div>
      <section className="panel form-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">SCHEDULE CHANGE</span><h2>Employee shift</h2><p>Changes affecting future bookings require reassignment or rescheduling before save.</p></div><span className="form-step"><span>1</span> Details</span></div>
        <form onSubmit={submit}>
          <div className="form-grid">{fields.map((item) => <Field key={item.label} {...item} />)}</div>
          <div className="shift-booking-warning">Before committing a shift change, check future appointments for this employee. This preview cannot perform that availability check.</div>
          <div className="form-footer"><span>Business timezone is configured in Salon Profile; shift times are local schedule times.</span><div><button className="button button-quiet" type="reset">Clear form</button><button className="button button-primary" type="submit"><Check size={16} /> Save shift</button></div></div>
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

export default ShiftForm;
