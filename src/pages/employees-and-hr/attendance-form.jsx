import "../../styles/pages/employees-and-hr/attendance-form.css";
import React, { useState } from "react";
import { Check, X } from "lucide-react";

export const route = "/employees-and-hr/attendance-form";
export const category = "Employees & HR";
export const title = "Attendance Form";

function AttendanceForm() {
  const fields = [
  {
    "label": "Employee",
    "type": "select",
    "options": [
      "Ayesha Khan",
      "Rafiq Ahmad",
      "Sara Malik",
      "Mitu Islam"
    ],
    "required": true
  },
  {
    "label": "Business date",
    "type": "date",
    "required": true
  },
  {
    "label": "Attendance status",
    "type": "select",
    "options": ["Present", "Late", "Absent"],
    "required": true
  },
  {
    "label": "Check-in time",
    "type": "time"
  },
  {
    "label": "Check-out time",
    "type": "time"
  },
  {
    "label": "Attendance notes",
    "type": "textarea",
    "placeholder": "Optional operational note"
  }
];
  const [notice, setNotice] = useState("");

  function submit(event) {
    event.preventDefault();
    setNotice("Preview only. No attendance record was saved.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Record one attendance entry per employee per salon-local business date.</p></div></div>
      <section className="panel form-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">ATTENDANCE RECORD</span><h2>Employee attendance</h2><p>If a record already exists for this employee and date, open it for authorized editing instead of creating a duplicate.</p></div><span className="form-step"><span>1</span> Details</span></div>
        <form onSubmit={submit}>
          <div className="form-grid">{fields.map((item) => <Field key={item.label} {...item} />)}</div>
          <div className="form-footer"><span>Attendance does not calculate salary deductions.</span><div><button className="button button-quiet" type="reset">Clear form</button><button className="button button-primary" type="submit"><Check size={16} /> Save attendance</button></div></div>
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

export default AttendanceForm;
