import DetailTable from "../../components/DetailTable.jsx";
import { useFrontDeskData, useFrontDeskSave } from "./frontDeskApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import { confirmAction } from "../../components/feedback.js";
import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";

export default function WalkInDetailsPage() {
  const [params] = useSearchParams();
  const id = params.get("visit");
  const result = useFrontDeskData(id ? `/visits/${id}` : null);
  const { save, pending } = useFrontDeskSave();
  const visit = result.data?.visit;
  const status = visit?.status?.replaceAll("_", " ");
  const statusClass = visit?.status === "waiting" ? "fd-blue" : "fd-green";
  const items = visit?.ticket_id ? result.data.items : result.data?.booked_services ?? [];

  async function closeVisit() {
    if (await confirmAction({ title: "Mark as left without service?", confirmLabel: "Close visit" })) {
      await save("post", `/visits/${id}/left-without-service`, {}, "Visit closed.", result.refresh);
    }
  }

  return (
    <div className="fd-dashboard fd-workflow-page">
      <FrontDeskHeader title="Walk-in details" />
      <Link className="fd-back-link" to="/front-desk-and-customers/walk-in-check-in">← Back to Walk-ins</Link>
      <SettingsLoad compact result={result} />
      {!id && <p>Select a visit from the queue.</p>}
      {visit && <>
      <section className="fd-card fd-page-panel fd-detail-panel">
        <header className="fd-card-heading"><h2>Walk-in overview</h2></header>
        <div className="fd-form-grid">
          <div className="fd-field floating-field">
            <label htmlFor="walk-in-queue-number">Queue number</label>
            <input className="fd-input" id="walk-in-queue-number" name="queueNumber" type="text" value={visit.queue_number} readOnly placeholder=" " />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="walk-in-chair">Chair (assigned)</label>
            <input className="fd-input" id="walk-in-chair" name="chair" type="text" value={visit.chair_name ?? "—"} readOnly placeholder=" " />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="walk-in-arrival">Arrival</label>
            <input className="fd-input" id="walk-in-arrival" name="arrival" type="text" value={visit.created_at ?? "—"} readOnly placeholder=" " />
          </div>
          {visit.started_at && <div className="fd-field floating-field">
            <label htmlFor="walk-in-started-at">Service started</label>
            <input className="fd-input" id="walk-in-started-at" type="text"
              value={visit.started_at.replace("T", " ").slice(0, 16)} readOnly placeholder=" " />
          </div>}
          <div className="fd-field floating-field">
            <label htmlFor="walk-in-duration">Total duration</label>
            <input className="fd-input" id="walk-in-duration" name="duration" type="text" value={`${result.data.duration_minutes} min`} readOnly placeholder=" " />
          </div>
          <div className="fd-field">
            <span className="fd-field-label">Visit status</span>
            <span className={`fd-badge ${statusClass}`}>{status}</span>
          </div>
        </div>
      </section>
      <section className="fd-card fd-page-panel fd-detail-panel">
        <header className="fd-card-heading"><h2>Customer</h2></header>
        <div className="fd-form-grid">
          <div className="fd-field floating-field">
            <label htmlFor="walk-in-customer-name">Customer</label>
            <input className="fd-input" id="walk-in-customer-name" name="customerName" type="text" value={visit.customer_name} readOnly placeholder=" " />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="walk-in-customer-mobile">Mobile</label>
            <input className="fd-input" id="walk-in-customer-mobile" name="mobile" type="tel" value={visit.mobile} readOnly placeholder=" " />
          </div>
        </div>
      </section>
      <section className="fd-card fd-page-panel fd-detail-panel">
        <header className="fd-card-heading"><h2>Service list</h2></header>
        <DetailTable title="Service list" className="table align-middle mb-0 fd-table fd-workflow-table">
            <thead>
              <tr><th scope="col">#</th><th scope="col">Service</th><th scope="col">Duration</th></tr>
            </thead>
            <tbody>
              {items.map((item, index) => <tr key={item.id}><td>{index + 1}</td><td>{item.name}</td><td>{item.duration_minutes} min</td></tr>)}
              {!items.length && <tr><td colSpan={3}>No services assigned.</td></tr>}
            </tbody>
          </DetailTable>
      </section>
      <div className="fd-form-actions">
        <button className="fd-control" type="button" disabled={pending || visit.status !== "waiting"} onClick={closeVisit}>
          Left Without Service
        </button>
        {visit.ticket_id && <Link className="fd-control fd-primary" to={`/front-desk-and-customers/service-ticket-and-checkout?ticket=${visit.ticket_id}`}>Open ticket</Link>}
        {visit.status === "waiting" && <Link className="fd-control fd-primary" to={`/front-desk-and-customers/assign-services-and-chair?visit=${id}`}>Assign services and chair</Link>}
      </div>
      </>}
    </div>
  );
}
