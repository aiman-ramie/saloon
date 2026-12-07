import DetailTable from "../../components/DetailTable.jsx";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { confirmAction } from "../../components/feedback.js";
import { schedulePayload, useSettingsData, useSettingsSave, weekSchedule } from "./settingsApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import { formatSettingsTime } from "./salonSettingsData.js";

export default function OpeningHoursPage() {
  const result = useSettingsData("/salon/opening-hours");
  const { save, pending } = useSettingsSave();
  if (!result.data) return <SettingsLoad result={result} />;
  const schedule = weekSchedule(result.data);

  async function closeDay(day, event) {
    event.currentTarget.closest("[popover]").hidePopover();
    if (pending || !await confirmAction({
      title: `Close every ${day.day}?`,
      message: "This changes your weekly opening schedule.",
      confirmLabel: "Close day",
    })) return;

    const updated = schedule.map((item) => item.weekday === day.weekday ? { ...item, closed: true } : item);
    await save("put", "/salon/opening-hours", schedulePayload(updated), `${day.day} marked closed.`, result.refresh);
  }

  return (
    <div className="fd-dashboard fd-workflow-page settings-page">
      <FrontDeskHeader title="Opening Hours">
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>
      <p className="settings-page-description">Set your salon’s weekly operating hours. These hours are used for booking availability.</p>
      <section className="fd-card fd-page-panel settings-schedule-panel" aria-labelledby="weekly-schedule-title">
        <h2 className="fd-section-title" id="weekly-schedule-title">Weekly Schedule</h2>
        <DetailTable title="Weekly schedule" result={result} toolbar={() => null} className="table align-middle mb-0 fd-table fd-workflow-table">
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Opens</th>
              <th scope="col">Closes</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {schedule.map((day) => {
              const actionId = `hours-actions-${day.day}`;
              return (
                <tr key={day.day}>
                  <td>{day.day}</td>
                  <td>{day.closed ? "Closed" : formatSettingsTime(day.opens)}</td>
                  <td>{day.closed ? "Closed" : formatSettingsTime(day.closes)}</td>
                  <td><span className={`settings-status-badge ${day.closed ? "is-closed" : "is-open"}`}>{day.closed ? "Closed" : "Open"}</span></td>
                  <td className="fd-row-action-cell">
                    <button className="appointment-row-action" type="button" aria-label={`Actions for ${day.day}`}
                      popovertarget={actionId} onClick={(event) => {
                        const bounds = event.currentTarget.getBoundingClientRect();
                        const menu = document.getElementById(actionId);
                        menu.style.setProperty("--action-right", `${window.innerWidth - bounds.right}px`);
                        const menuHeight = 80;
                        const top = bounds.bottom + 4 + menuHeight <= window.innerHeight
                          ? bounds.bottom + 4 : Math.max(4, bounds.top - menuHeight - 4);
                        menu.style.setProperty("--action-top", `${top}px`);
                      }}>•••</button>
                    <div className="appointment-row-actions" id={actionId} popover="auto">
                      <Link to={`/salon-settings/opening-hours-form?day=${encodeURIComponent(day.day)}`}>
                        <SalonIcon name="edit" size={16} />Edit schedule
                      </Link>
                      {day.closed ? (
                        <Link to={`/salon-settings/opening-hours-form?day=${encodeURIComponent(day.day)}&open=1`}>
                          <SalonIcon name="check" size={16} />Open day
                        </Link>
                      ) : <button type="button" disabled={pending} onClick={(event) => closeDay(day, event)}>
                        <SalonIcon name="close" size={16} />Close day
                      </button>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </DetailTable>
      </section>
    </div>
  );
}
