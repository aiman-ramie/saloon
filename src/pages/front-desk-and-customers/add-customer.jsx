import "../../styles/pages/front-desk-and-customers/add-customer.css";
import React, { useState } from "react";
import { Check, X } from "lucide-react";

export const route = "/front-desk-and-customers/add-customer";
export const category = "Front Desk & Customers";
export const title = "Add Customer";

function AddCustomer() {
  const fields = [
  {
    "label": "Full name",
    "placeholder": "e.g. Ayesha Khan",
    "required": true
  },
  {
    "label": "Mobile number",
    "placeholder": "+92 300 1234567",
    "required": true
  },
  {
    "label": "Email address",
    "placeholder": "name@example.com"
  },
  {
    "label": "Date of birth",
    "type": "date"
  },
  {
    "label": "Gender",
    "type": "select",
    "options": [
      "Female",
      "Male",
      "Prefer not to say"
    ]
  },
  {
    "label": "Preferred contact method",
    "type": "select",
    "options": [
      "Call",
      "SMS",
      "WhatsApp",
      "Email"
    ]
  },
  {
    "label": "Customer notes",
    "type": "textarea",
    "placeholder": "Preferences, allergies, or other helpful notes"
  }
];
  const [notice, setNotice] = useState("");

  function submit(event) {
    event.preventDefault();
    setNotice("Preview only. No changes were saved to a backend.");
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

export default AddCustomer;
