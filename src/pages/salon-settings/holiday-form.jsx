import "../../styles/pages/salon-settings/holiday-form.css";
import React, { useState } from "react";
import { Check, X } from "lucide-react";

export const route = "/salon-settings/holiday-form";
export const category = "Salon Settings";
export const title = "Holiday Form";

function HolidayForm() {
  const [repeatEveryYear, setRepeatEveryYear] = useState(false);
  const [allDay, setAllDay] = useState(true);
  const [notice, setNotice] = useState("");

  function submit(event) {
    event.preventDefault();
    setNotice("Preview only. Closure was not saved; resolve affected future bookings before a real save.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Create a salon holiday or closure and resolve impacted appointments before saving.</p></div></div>
      <section className="panel form-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">HOLIDAY / CLOSURE</span><h2>Closure details</h2><p>Existing bookings affected by the date or time change must be rescheduled before saving.</p></div><span className="form-step"><span>1</span> Schedule</span></div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <label className="form-field"><span>Holiday / closure name <b>*</b></span><input placeholder="e.g. Annual salon closure" required /></label>
            <label className="form-field"><span>Closure type <b>*</b></span><select defaultValue="holiday"><option value="holiday">Holiday</option><option value="closure">Salon closure</option></select></label>
            <label className="form-field"><span>Start date <b>*</b></span><input type="date" required /></label>
            <label className="form-field"><span>End date <b>*</b></span><input type="date" required /></label>
            <label className="check-row closure-check"><input type="checkbox" checked={repeatEveryYear} onChange={(event) => setRepeatEveryYear(event.target.checked)} /> Repeat every year</label>
            <label className="check-row closure-check"><input type="checkbox" checked={allDay} onChange={(event) => setAllDay(event.target.checked)} /> All day</label>
            {!allDay && <><label className="form-field"><span>Start time <b>*</b></span><input type="time" required /></label><label className="form-field"><span>End time <b>*</b></span><input type="time" required /></label></>}
            <label className="form-field closure-notes"><span>Notes</span><textarea placeholder="Optional closure details" /></label>
          </div>
          <div className="closure-warning" role="note">Before a real save, identify every affected future booking and reschedule it. The preview has no booking data connection.</div>
          <div className="form-footer"><span>Repeat and all-day settings are part of the closure record.</span><div><button className="button button-quiet" type="reset">Clear form</button><button className="button button-primary" type="submit"><Check size={16} /> Save closure</button></div></div>
        </form>
      </section>
      {notice && <div className="toast" role="status"><Check size={17} />{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}

export default HolidayForm;
