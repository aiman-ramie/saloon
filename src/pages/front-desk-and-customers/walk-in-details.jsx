import "../../styles/pages/front-desk-and-customers/walk-in-details.css";
import React, { useMemo, useState } from "react";
import { ArrowLeft, Check, Search, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export const route = "/front-desk-and-customers/walk-in-details";
export const category = "Front Desk & Customers";
export const title = "Walk-in Details";

const initialVisits = [
  { id: "V-1043", customer: "Usman Raza", mobile: "0303 1234567", arrived: "02:05 PM", queue: 2, state: "Waiting", chair: "None", employee: "Not assigned", service: "None", ticket: "Not created" },
  { id: "V-1044", customer: "Ali Hassan", mobile: "0301 5554321", arrived: "02:12 PM", queue: 3, state: "Waiting", chair: "None", employee: "Not assigned", service: "None", ticket: "Not created" },
  { id: "V-1045", customer: "Nadia Khan", mobile: "0302 7654321", arrived: "02:18 PM", queue: 4, state: "Assigned", chair: "Chair 01", employee: "Rafiq Ahmad", service: "Haircut", ticket: "Not created" },
  { id: "V-1046", customer: "Hira Ahmed", mobile: "0300 8877665", arrived: "02:24 PM", queue: 0, state: "In service", chair: "Chair 03", employee: "Sara Malik", service: "Manicure & spa", ticket: "TK-1050" },
];

function WalkInDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const [visits, setVisits] = useState(initialVisits);
  const [selectedId, setSelectedId] = useState(location.state?.visitId || initialVisits[0].id);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const selectedVisit = visits.find((visit) => visit.id === selectedId) || visits[0];
  const visibleVisits = useMemo(() => visits.filter((visit) =>
    `${visit.id} ${visit.customer} ${visit.mobile} ${visit.state}`.toLowerCase().includes(search.toLowerCase())), [visits, search]);
  const waitingCount = visits.filter((visit) => visit.state === "Waiting" || visit.state === "Assigned").length;
  const activeCount = visits.filter((visit) => visit.state === "In service").length;

  function closeVisit() {
    if (!selectedVisit || (selectedVisit.state !== "Waiting" && selectedVisit.state !== "Assigned")) {
      setNotice("Only a visit that has not started service can be marked left without service.");
      return;
    }
    setVisits((current) => current.map((visit) => visit.id === selectedId
      ? { ...visit, state: "Left without service", queue: 0 }
      : visit));
    setNotice("Preview only. Visit was not closed in a backend; no ticket or sale was created.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><button className="back-link" type="button" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</button></div><Link className="button button-outline" to="/front-desk-and-customers/walk-in-and-visit-check-in">New check-in</Link></div>
      <section className="stats-grid walk-in-stats">
        <article className="stat-card"><div className="stat-icon stat-icon-0" /><div className="stat-copy"><span>Waiting / assigned</span><strong>{waitingCount}</strong><small>Visits with no active service yet</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-1" /><div className="stat-copy"><span>In service</span><strong>{activeCount}</strong><small>Ticket already started</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-2" /><div className="stat-copy"><span>Queue records</span><strong>{visits.length}</strong><small>All current preview visits</small></div></article>
      </section>
      <div className="walk-in-details-layout">
        <section className="panel walk-in-queue-panel">
          <div className="panel-heading"><span className="panel-kicker">WALK-IN QUEUE</span><h2>Select a visit</h2></div>
          <label className="input-search walk-in-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search customer or visit" /></label>
          <div className="walk-in-queue-list">{visibleVisits.map((visit) => <button className={`walk-in-queue-item ${selectedVisit.id === visit.id ? "walk-in-queue-item-active" : ""}`} type="button" key={visit.id} onClick={() => setSelectedId(visit.id)}>
            <span className="walk-in-queue-copy"><strong>{visit.customer}</strong><small>{visit.id} · {visit.arrived}</small></span><span className={`status-pill ${visit.state === "Waiting" ? "status-warning" : visit.state === "In service" ? "status-good" : visit.state === "Assigned" ? "status-neutral" : "status-danger"}`}><span />{visit.state}</span>
          </button>)}</div>
          {visibleVisits.length === 0 && <p className="empty-state">No visits match your search.</p>}
        </section>
        <section className="panel walk-in-detail-panel">
          <div className="detail-banner"><div className="avatar avatar-large">{selectedVisit.customer.split(" ").map((part) => part[0]).slice(0, 2).join("")}</div><div><span className="panel-kicker">VISIT {selectedVisit.id}{selectedVisit.queue ? ` · QUEUE POSITION ${selectedVisit.queue}` : ""}</span><h2>{selectedVisit.customer}</h2><p>Walk-in · Arrived 26 Nov 2026 at {selectedVisit.arrived} · Demonstration visit</p></div><span className={`status-pill ${selectedVisit.state === "Waiting" ? "status-warning" : selectedVisit.state === "In service" ? "status-good" : selectedVisit.state === "Assigned" ? "status-neutral" : "status-danger"}`}><span />{selectedVisit.state}</span></div>
          <div className="detail-columns">
            <div><DetailItem label="Visit state" value={selectedVisit.state} /><DetailItem label="Assigned chair" value={selectedVisit.chair} /><DetailItem label="Service ticket" value={selectedVisit.ticket} /></div>
            <div><DetailItem label="Customer mobile" value={selectedVisit.mobile} /><DetailItem label="Assigned employee" value={selectedVisit.employee} /><DetailItem label="Selected service" value={selectedVisit.service} /></div>
          </div>
          {selectedVisit.state !== "In service" && selectedVisit.state !== "Left without service" && <div className="walk-in-next-step"><strong>Check-in created a visit only.</strong><span>A service ticket is created only after a service is selected and started.</span></div>}
          <div className="appointment-action-row">
            {(selectedVisit.state === "Waiting" || selectedVisit.state === "Assigned") && <>
              <Link className="button button-outline" to="/front-desk-and-customers/assign-services-and-chair" state={{ visitId: selectedVisit.id }}>Assign service and chair</Link>
              <Link className="button button-primary" to="/front-desk-and-customers/assign-services-and-chair" state={{ visitId: selectedVisit.id }}>Begin service</Link>
              <button className="button button-danger" type="button" onClick={closeVisit}>Left Without Service</button>
            </>}
            {selectedVisit.state === "In service" && <Link className="button button-primary" to="/front-desk-and-customers/service-ticket-and-checkout">Open service ticket</Link>}
            {selectedVisit.state === "Left without service" && <span className="walk-in-closed-note">No service ticket was created for this visit.</span>}
          </div>
        </section>
      </div>
      {notice && <div className="toast" role="status"><Check size={17} />{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}

function DetailItem({ label, value }) {
  return <div className="detail-item"><span>{label}</span><strong>{value}</strong></div>;
}

export default WalkInDetails;
