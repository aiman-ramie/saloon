import "../../styles/pages/services-and-inventory/product-form.css";
import React, { useState } from "react";
import { Check, X } from "lucide-react";

export const route = "/services-and-inventory/product-form";
export const category = "Services & Inventory";
export const title = "Product Form";

function ProductForm() {
  const fields = [
  {
    "label": "Product name",
    "placeholder": "Enter product name",
    "required": true
  },
  {
    "label": "SKU",
    "placeholder": "e.g. PRD-1001",
    "required": true
  },
  {
    "label": "Category",
    "type": "select",
    "options": [
      "Hair care",
      "Skin care",
      "Nail care",
      "Tools",
      "Other"
    ],
    "required": true
  },
  {
    "label": "Quantity on hand",
    "type": "number",
    "placeholder": "0",
    "required": true
  },
  {
    "label": "Minimum stock level",
    "type": "number",
    "placeholder": "0",
    "required": true
  },
  {
    "label": "Unit cost (PKR)",
    "type": "number",
    "placeholder": "0.00"
  },
  {
    "label": "Retail price (PKR)",
    "type": "number",
    "placeholder": "0.00"
  },
  {
    "label": "Supplier",
    "placeholder": "Supplier name"
  },
  {
    "label": "Product notes",
    "type": "textarea",
    "placeholder": "Optional notes"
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

export default ProductForm;
