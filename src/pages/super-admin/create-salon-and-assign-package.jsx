import "../../styles/pages/super-admin/create-salon-and-assign-package.css";
import React, { useState } from "react";
import { Check, X } from "lucide-react";

export const route = "/super-admin/create-salon-and-assign-package";
export const category = "Super Admin";
export const title = "Create Salon and Assign Package";

function CreateSalonAndAssignPackage() {
  const fields = [
  {
    "label": "Salon name",
    "placeholder": "Enter salon name",
    "required": true
  },
  {
    "label": "Owner name",
    "placeholder": "Enter full name",
    "required": true
  },
  {
    "label": "Owner email",
    "placeholder": "admin@salon.com",
    "required": true
  },
  {
    "label": "Phone",
    "placeholder": "+92 300 1234567",
    "required": true
  },
  {
    "label": "Owner initial password",
    "type": "password",
    "placeholder": "Set initial password",
    "required": true
  },
  {
    "label": "Address (optional)",
    "type": "textarea",
    "placeholder": "Salon address"
  },
  {
    "label": "Package",
    "type": "select",
    "options": [
      "Basic",
      "Professional",
      "Enterprise"
    ],
    "required": true
  },
];
  const [notice, setNotice] = useState("");

  function submit(event) {
    event.preventDefault();
    setNotice("Preview only. No changes were saved to a backend.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Provision the salon, owner account and initial subscription together.</p></div></div>
      <section className="panel form-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">ATOMIC PROVISIONING</span><h2>Salon and owner details</h2><p>The server generates the salon ID and initializes the selected package.</p></div><span className="form-step"><span>1</span> Provision</span></div>
        <form onSubmit={submit}>
          <div className="form-grid">{fields.map((item) => <Field key={item.label} {...item} />)}</div>
          <div className="provisioning-note">Initial credentials must be shared directly by phone or call. Do not send an invitation email. Salon data is isolated within its own tenant scope.</div>
          <div className="form-footer"><span>Package names only · no unapproved prices or entitlements shown</span><div><button className="button button-quiet" type="reset">Clear form</button><button className="button button-primary" type="submit"><Check size={16} /> Save and provision</button></div></div>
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
        <input type={type} placeholder={placeholder} required={required} minLength={type === "password" ? 8 : undefined} autoComplete={type === "password" ? "new-password" : undefined} />
      )}
    </label>
  );
}

export default CreateSalonAndAssignPackage;
