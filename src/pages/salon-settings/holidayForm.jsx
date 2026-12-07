import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { useSettingsData, useSettingsSave } from "./settingsApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";

export default function HolidayFormPage() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("holidayId");
  const profile = useSettingsData("/salon/profile");
  const result = useSettingsData(id ? `/salon/closures/${id}` : null);
  if (!profile.data) return <SettingsLoad result={profile} />;
  if (id && !result.data) return <SettingsLoad result={result} />;
  return <HolidayForm key={id ?? "new"} id={id} initial={result.data} today={profile.data.today} />;
}

function HolidayForm({ id, initial, today }) {
  const navigate = useNavigate();
  const [name, setName] = useState(initial?.name ?? "");
  const { save, pending } = useSettingsSave();
  const [startDate, setStartDate] = useState(initial?.closure_date ?? today);
  const [startTime, setStartTime] = useState(initial?.starts_at?.slice(0, 5) ?? "");
  const [endTime, setEndTime] = useState(initial?.ends_at?.slice(0, 5) ?? "");
  const [allDay, setAllDay] = useState(initial?.is_all_day ?? true);
  const [repeatsYearly, setRepeatsYearly] = useState(initial?.repeats_yearly ?? false);

  function submit(event) {
    event.preventDefault();
    void save(id ? "patch" : "post", id ? `/salon/closures/${id}` : "/salon/closures", {
      name, closure_date: startDate, is_all_day: allDay, repeats_yearly: repeatsYearly,
      starts_at: allDay ? null : startTime, ends_at: allDay ? null : endTime,
    }, "Closure saved.", (record) => {
      if (!id) navigate(`/salon-settings/holiday-form?holidayId=${record.id}`, { replace: true });
    });
  }

  return (
    <div className="fd-dashboard fd-workflow-page settings-page">
      <FrontDeskHeader title={id ? "Edit holiday or closure" : "Add holiday or closure"}>
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>
      <Link className="fd-back-link" to="/salon-settings/holidays-and-closures"><SalonIcon name="back" />Back to holidays & closures</Link>
      <form className="fd-card fd-page-panel fd-form-panel settings-form-panel" onSubmit={submit}>
        <h2 className="fd-section-title">Closure details</h2>
        <div className="fd-form-grid">
          <div className="fd-field floating-field">
            <label htmlFor="holiday-name">Name <span className="fd-required">*</span></label>
            <input className="fd-input" id="holiday-name" name="name" type="text" required value={name}
              onChange={(event) => setName(event.target.value)} placeholder=" " />
          </div>
          <div className="fd-field">
            <label htmlFor="holiday-start-date">Closure date <span className="fd-required">*</span></label>
            <input className="fd-input" id="holiday-start-date" name="closure_date" type="date" required min={today} value={startDate}
              onChange={(event) => setStartDate(event.target.value)} />
          </div>
          <div className="fd-field">
            <label htmlFor="holiday-start-time">Starts at {!allDay && <span className="fd-required">*</span>}</label>
            <input className="fd-input" id="holiday-start-time" name="starts_at" type="time" required={!allDay} value={startTime}
              disabled={allDay} onChange={(event) => setStartTime(event.target.value)} />
          </div>
          <div className="fd-field">
            <label htmlFor="holiday-end-time">Ends at {!allDay && <span className="fd-required">*</span>}</label>
            <input className="fd-input" id="holiday-end-time" name="ends_at" type="time" required={!allDay} value={endTime}
              disabled={allDay} onChange={(event) => setEndTime(event.target.value)} />
          </div>
        </div>
        <div className="settings-checkbox-row">
          <label className="settings-checkbox-field" htmlFor="holiday-all-day">
            <input id="holiday-all-day" name="is_all_day" type="checkbox" checked={allDay} onChange={(event) => setAllDay(event.target.checked)} />
            All day
          </label>
          <label className="settings-checkbox-field" htmlFor="holiday-repeat-yearly">
            <input id="holiday-repeat-yearly" name="repeats_yearly" type="checkbox" checked={repeatsYearly}
              onChange={(event) => setRepeatsYearly(event.target.checked)} />
            Repeat yearly
          </label>
        </div>
        <div className="fd-form-actions">
          <Link className="fd-control" to="/salon-settings/holidays-and-closures">Cancel</Link>
          <button className="fd-control fd-primary" type="submit" disabled={pending}>Save closure</button>
        </div>
      </form>
    </div>
  );
}
