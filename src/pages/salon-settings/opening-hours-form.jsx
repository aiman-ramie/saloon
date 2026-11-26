import "../../styles/pages/salon-settings/opening-hours-form.css";
import React, { useState } from "react";
import { Check, X } from "lucide-react";

export const route = "/salon-settings/opening-hours-form";
export const category = "Salon Settings";
export const title = "Opening Hours Form";

function OpeningHoursForm() {
  const fields = [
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
    "label": "Salon status",
    "type": "select",
    "options": [
      "Open",
      "Closed"
    ],
    "required": true
  },
  {
    "label": "Opening time",
    "type": "time"
  },
  {
    "label": "Closing time",
    "type": "time"
  },
  {
    "label": "Break start",
    "type": "time"
  },
  {
    "label": "Break end",
    "type": "time"
  }
];
  const [notice, setNotice] = useState("");

  function submit(event) {
    event.preventDefault();
    setNotice("Preview only. No opening hours were saved.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Set regular business hours and resolve appointment conflicts before saving changes.</p></div></div>
      <section className="panel form-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">BUSINESS HOURS</span><h2>Opening hours</h2><p>Business timezone comes from Salon Profile, not this weekly schedule.</p></div><span className="form-step"><span>1</span> Details</span></div>
        <form onSubmit={submit}>
          <div className="form-grid">{fields.map((item) => <Field key={item.label} {...item} />)}</div>
          <div className="opening-hours-warning">If these hours affect future appointments, reassign or reschedule them before committing the change.</div>
          <div className="form-footer"><span>Future bookings must remain valid after the update.</span><div><button className="button button-quiet" type="reset">Clear form</button><button className="button button-primary" type="submit"><Check size={16} /> Save hours</button></div></div>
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

export default OpeningHoursForm;
