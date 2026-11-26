import "../../styles/pages/front-desk-and-customers/book-a-service.css";
import React, { useState } from "react";
import { Check, X } from "lucide-react";
import { useLocation } from "react-router-dom";

export const route = "/front-desk-and-customers/book-a-service";
export const category = "Front Desk & Customers";
export const title = "Book a Service";

function BookAService() {
  const location = useLocation();
  const selectedCustomer = location.state?.customer;
  const fields = [
  {
    "label": "Customer name",
    "placeholder": "Enter full name",
    "defaultValue": selectedCustomer?.name,
    "required": true
  },
  {
    "label": "Mobile number",
    "placeholder": "+92 300 1234567",
    "defaultValue": selectedCustomer?.mobile,
    "required": true
  },
  {
    "label": "Service",
    "type": "select",
    "options": [
      "Signature haircut",
      "Hair coloring",
      "Manicure & spa",
      "Deep conditioning"
    ],
    "required": true
  },
  {
    "label": "Appointment date",
    "type": "date",
    "required": true
  },
  {
    "label": "Appointment time",
    "type": "time",
    "required": true
  },
  {
    "label": "Assigned stylist",
    "type": "select",
    "options": [
      "Any available",
      "Ayesha Khan",
      "Bilal Ahmed",
      "Sara Malik"
    ]
  },
  {
    "label": "Chair",
    "type": "select",
    "options": [
      "Any available",
      "Chair 01",
      "Chair 02",
      "Chair 03"
    ]
  },
  {
    "label": "Booking notes",
    "type": "textarea",
    "placeholder": "Special requests or consultation notes"
  }
];
  const [notice, setNotice] = useState("");

  function submit(event) {
    event.preventDefault();
    setNotice("Preview only. No changes were saved to a backend.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>{selectedCustomer ? `Booking for ${selectedCustomer.name}; confirm service, staff and availability.` : "Create a staff-managed appointment after validating staff and chair availability."}</p></div></div>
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

function Field({ label, type = "text", placeholder, options, required, defaultValue }) {
  return (
    <label className="form-field">
      <span>{label}{required && <b> *</b>}</span>
      {type === "select" ? (
        <select required={required} defaultValue={defaultValue || ""}><option value="" disabled>Select {label.toLowerCase()}</option>{options.map((option) => <option key={option}>{option}</option>)}</select>
      ) : type === "textarea" ? (
        <textarea placeholder={placeholder} required={required} defaultValue={defaultValue} />
      ) : (
        <input type={type} placeholder={placeholder} required={required} defaultValue={defaultValue} />
      )}
    </label>
  );
}

export default BookAService;
