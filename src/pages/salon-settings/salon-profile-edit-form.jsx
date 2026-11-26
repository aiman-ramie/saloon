import "../../styles/pages/salon-settings/salon-profile-edit-form.css";
import React, { useState } from "react";
import { Check, X } from "lucide-react";

export const route = "/salon-settings/salon-profile-edit-form";
export const category = "Salon Settings";
export const title = "Salon Profile Edit Form";

function SalonProfileEditForm() {
  const fields = [
  {
    "label": "Salon name",
    "placeholder": "Enter salon name",
    "required": true
  },
  {
    "label": "Phone number",
    "placeholder": "+92 300 1234567",
    "required": true
  },
  {
    "label": "Email address",
    "placeholder": "hello@salon.com"
  },
  {
    "label": "Website",
    "placeholder": "https://"
  },
  {
    "label": "Address",
    "placeholder": "Street and area"
  },
  {
    "label": "City",
    "placeholder": "Lahore"
  },
  {
    "label": "Country",
    "type": "select",
    "options": [
      "Pakistan",
      "United Arab Emirates",
      "Other"
    ]
  },
  {
    "label": "Tax registration number",
    "placeholder": "Optional"
  },
  {
    "label": "About the salon",
    "type": "textarea",
    "placeholder": "Short salon description"
  }
];
  const [notice, setNotice] = useState("");

  function submit(event) {
    event.preventDefault();
    setNotice("Preview only. Salon details were not saved.");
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

export default SalonProfileEditForm;
