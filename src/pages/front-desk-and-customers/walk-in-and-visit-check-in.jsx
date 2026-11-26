import "../../styles/pages/front-desk-and-customers/walk-in-and-visit-check-in.css";
import React, { useState } from "react";
import { Check, X } from "lucide-react";
import { useLocation } from "react-router-dom";

export const route = "/front-desk-and-customers/walk-in-and-visit-check-in";
export const category = "Front Desk & Customers";
export const title = "Walk-in and Visit Check-in";

function WalkInAndVisitCheckIn() {
  const location = useLocation();
  const booking = location.state?.booking;
  const fields = [
  {
    "label": "Customer name",
    "placeholder": "Enter full name",
    "defaultValue": booking?.customer,
    "required": true
  },
  {
    "label": "Mobile number",
    "placeholder": "+92 300 1234567",
    "defaultValue": booking?.mobile,
    "required": true
  },
  {
    "label": "Visit type",
    "type": "select",
    "defaultValue": booking ? "Appointment" : "",
    "options": [
      "Walk-in",
      "Appointment"
    ],
    "required": true
  },
  {
    "label": "Requested service",
    "type": "select",
    "options": [
      "No service selected",
      "Haircut",
      "Beard trim",
      "Hair color",
      "Facial",
      "Signature haircut",
      "Hair coloring",
      "Deep conditioning",
      "Manicure & spa",
      "Other"
    ],
    "defaultValue": booking?.service
  },
  {
    "label": "Preferred stylist",
    "type": "select",
    "options": [
      "Any available",
      "Ayesha Khan",
      "Bilal Ahmed",
      "Rafiq Ahmad",
      "Sara Malik",
      "Sara Noor"
    ],
    "defaultValue": booking?.employee
  },
  {
    "label": "Appointment reference",
    "placeholder": "e.g. BK-1024",
    "defaultValue": booking?.id
  },
  {
    "label": "Chair",
    "type": "select",
    "options": [
      "No chair assigned",
      "Chair 01",
      "Chair 07",
      "Chair 08"
    ]
  },
  {
    "label": "Check-in date",
    "type": "date",
    "defaultValue": booking?.date,
    "required": true
  },
  {
    "label": "Check-in time",
    "type": "time",
    "defaultValue": toTimeInput(booking?.time),
    "required": true
  },
  {
    "label": "Visit notes",
    "type": "textarea",
    "placeholder": "Preferences or service requests"
  }
];
  const [notice, setNotice] = useState("");

  function submit(event) {
    event.preventDefault();
    const action = event.nativeEvent.submitter?.value;
    setNotice(action === "queue"
      ? "Preview only. The visitor was not added to a persistent queue."
      : "Preview only. No visit, ticket, or chair assignment was recorded.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Check in a walk-in or appointment without creating a service ticket.</p></div></div>
      <section className="panel form-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">VISIT INTAKE</span><h2>Customer and arrival details</h2><p>Service and chair are optional. A service ticket is created only when service starts.</p></div><span className="form-step"><span>1</span> Check in</span></div>
        <form onSubmit={submit}>
          <div className="form-grid">{fields.map((item) => <Field key={item.label} {...item} />)}</div>
          <div className="form-footer"><span>Fields marked <b>*</b> are required</span><div><button className="button button-quiet" type="button" onClick={() => setNotice("No visit data was saved.")}>Cancel</button><button className="button button-outline" type="submit" value="queue"><Check size={16} /> Add to queue</button><button className="button button-primary" type="submit" value="check-in"><Check size={16} /> Check in</button></div></div>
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

function toTimeInput(value) {
  if (!value) return "";
  const [time, meridiem] = value.split(" ");
  const [hour, minute] = time.split(":").map(Number);
  const hour24 = (hour % 12) + (meridiem === "PM" ? 12 : 0);
  return `${String(hour24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export default WalkInAndVisitCheckIn;
