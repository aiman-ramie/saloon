import "../../styles/pages/salon-settings/chair-form.css";
import React, { useState } from "react";
import { Check, X } from "lucide-react";

export const route = "/salon-settings/chair-form";
export const category = "Salon Settings";
export const title = "Chair Form";

function ChairForm() {
  const fields = [
  {
    "label": "Chair name",
    "placeholder": "e.g. Chair 05",
    "required": true
  },
  {
    "label": "Chair code",
    "placeholder": "CHR-005"
  },
  {
    "label": "Chair type",
    "type": "select",
    "options": [
      "Styling",
      "Shampoo",
      "Nail station",
      "Treatment"
    ],
    "required": true
  },
  {
    "label": "Floor / area",
    "type": "select",
    "options": [
      "Main floor",
      "Wash area",
      "Treatment room"
    ]
  },
  {
    "label": "Availability",
    "type": "select",
    "options": [
      "Available",
      "Maintenance",
      "Inactive"
    ],
    "required": true
  },
  {
    "label": "Notes",
    "type": "textarea",
    "placeholder": "Optional chair notes"
  }
];
  const [notice, setNotice] = useState("");

  function submit(event) {
    event.preventDefault();
    setNotice("Preview only. No chair settings were saved.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Maintain salon chairs while protecting future bookings assigned to each chair.</p></div></div>
      <section className="panel form-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">CHAIR SETTINGS</span><h2>Chair details</h2><p>Inactive chairs cannot retain unresolved future appointments.</p></div><span className="form-step"><span>1</span> Details</span></div>
        <form onSubmit={submit}>
          <div className="form-grid">{fields.map((item) => <Field key={item.label} {...item} />)}</div>
          <div className="chair-booking-warning">Before marking a chair inactive, reassign all future appointments to another available chair. The preview cannot check booking conflicts.</div>
          <div className="form-footer"><span>Required fields are marked with *</span><div><button className="button button-quiet" type="reset">Clear form</button><button className="button button-primary" type="submit"><Check size={16} /> Save chair</button></div></div>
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

export default ChairForm;
