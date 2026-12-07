import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { schedulePayload, useSettingsData, weekSchedule, useSettingsSave } from "./settingsApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";

export default function OpeningHoursFormPage() {
  const result = useSettingsData("/salon/opening-hours");
  if (!result.data) return <SettingsLoad result={result} />;
  return <OpeningHoursForm initial={result.data} />;
}

function OpeningHoursForm({ initial }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const selectedDay = searchParams.get("day");
  const openingDay = searchParams.get("open") === "1";
  const [schedule, setSchedule] = useState(() => weekSchedule(initial).map((day) =>
    openingDay && day.day === selectedDay ? { ...day, closed: false } : day));
  const { save, pending } = useSettingsSave();

  function updateDay(dayName, field, value) {
    setSchedule((currentSchedule) => currentSchedule.map((day) =>
      day.day === dayName ? { ...day, [field]: value } : day));
  }

  function submit(event) {
    event.preventDefault();
    void save("put", "/salon/opening-hours", schedulePayload(schedule), "Opening hours saved.",
      () => navigate("/salon-settings/opening-hours", { replace: true }));
  }

  return (
    <div className="fd-dashboard fd-workflow-page settings-page">
      <FrontDeskHeader title="Edit opening hours">
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>
      <Link className="fd-back-link" to="/salon-settings/opening-hours"><SalonIcon name="back" />Back to salon settings</Link>
      <form className="fd-card fd-page-panel fd-form-panel settings-form-panel" onSubmit={submit}>
        <h2 className="fd-section-title">Opening hours</h2>
        <p className="settings-form-description">Set your salon’s weekly opening hours. Toggle “Closed” for any day the salon is not open.</p>
        <div className="settings-opening-hours-header">
          <strong>Day</strong><strong>Closed</strong><strong>Opens</strong><strong>Closes</strong>
        </div>
        <div className="settings-opening-hours-list">
          {schedule.map((day) => (
            <div className={`settings-opening-hours-row${selectedDay === day.day ? " is-highlighted" : ""}`} key={day.day}>
              <strong>{day.day}</strong>
              <label className="settings-toggle-field" htmlFor={`closed-${day.day}`}>
                <input id={`closed-${day.day}`} name={`closed-${day.day}`} type="checkbox" checked={day.closed}
                  onChange={(event) => updateDay(day.day, "closed", event.target.checked)} />
                <span>Closed</span>
              </label>
              <input type="time" className="fd-input" id={`opens-${day.day}`} name={`opens-${day.day}`} value={day.opens}
                disabled={day.closed} onChange={(event) => updateDay(day.day, "opens", event.target.value)} />
              <input type="time" className="fd-input" id={`closes-${day.day}`} name={`closes-${day.day}`} value={day.closes}
                disabled={day.closed} onChange={(event) => updateDay(day.day, "closes", event.target.value)} />
            </div>
          ))}
        </div>
        <div className="fd-form-actions">
          <Link className="fd-control" to="/salon-settings/opening-hours">Cancel</Link>
          <button className="fd-control fd-primary" type="submit" disabled={pending}>Save schedule</button>
        </div>
      </form>
    </div>
  );
}
