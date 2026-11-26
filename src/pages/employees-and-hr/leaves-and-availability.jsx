import "../../styles/pages/employees-and-hr/leaves-and-availability.css";
import React, { useMemo, useState } from "react";
import { CalendarDays, Check, Search, X } from "lucide-react";
import { Link } from "react-router-dom";

export const route = "/employees-and-hr/leaves-and-availability";
export const category = "Employees & HR";
export const title = "Leaves and Availability";

const initialRequests = [
  { id: "LV-201", employee: "Ayesha Khan", type: "Annual", start: "2026-12-12", end: "2026-12-13", status: "Approved", conflict: false },
  { id: "LV-202", employee: "Bilal Ahmed", type: "Sick", start: "2026-11-27", end: "2026-11-27", status: "Pending", conflict: false },
  { id: "LV-203", employee: "Sara Malik", type: "Personal", start: "2026-12-02", end: "2026-12-02", status: "Approved", conflict: false },
  { id: "LV-204", employee: "Omar Farooq", type: "Annual", start: "2026-12-05", end: "2026-12-06", status: "Pending", conflict: true },
];

function LeavesAndAvailability() {
  const [requests, setRequests] = useState(initialRequests);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All requests");
  const [selectedId, setSelectedId] = useState("");
  const [notice, setNotice] = useState("");
  const selectedRequest = requests.find((request) => request.id === selectedId);
  const visibleRequests = useMemo(() => requests.filter((request) => {
    const matchesText = `${request.id} ${request.employee} ${request.type}`.toLowerCase().includes(search.toLowerCase());
    return matchesText && (filter === "All requests" || request.status === filter);
  }), [requests, search, filter]);
  const pendingCount = requests.filter((request) => request.status === "Pending").length;
  const approvedCount = requests.filter((request) => request.status === "Approved").length;

  function decideRequest(status) {
    if (!selectedRequest) {
      setNotice("Select a leave request before recording a decision.");
      return;
    }
    if (status === "Approved" && selectedRequest.conflict) {
      setNotice("Approval blocked in this preview: resolve the shift and future-booking conflict first.");
      return;
    }
    setRequests((current) => current.map((request) => request.id === selectedId ? { ...request, status } : request));
    setNotice(`Preview only. Leave request ${status.toLowerCase()} state was not saved to a backend.`);
    setSelectedId("");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Review leave requests against employee shifts and future bookings before approval.</p></div><div className="heading-actions"><Link className="button button-primary" to="/employees-and-hr/leave-form"><CalendarDays size={16} /> Request leave</Link></div></div>
      <section className="stats-grid leave-stats">
        <article className="stat-card"><div className="stat-icon stat-icon-0" /><div className="stat-copy"><span>Pending requests</span><strong>{pendingCount}</strong><small>Needs manager review</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-1" /><div className="stat-copy"><span>Approved</span><strong>{approvedCount}</strong><small>Current preview list</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-2" /><div className="stat-copy"><span>Request records</span><strong>{requests.length}</strong><small>All statuses</small></div></article>
      </section>
      <section className="panel records-panel leave-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">LEAVE REGISTER</span><h2>Requests and availability</h2></div></div>
        <div className="table-toolbar">
          <label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search employee or request" /></label>
          <select aria-label="Filter leave requests" value={filter} onChange={(event) => setFilter(event.target.value)}><option>All requests</option><option>Pending</option><option>Approved</option><option>Rejected</option></select>
        </div>
        <div className="table-wrap"><table><thead><tr><th>Request</th><th>Employee</th><th>Leave type</th><th>Dates</th><th>Status</th><th>Review</th></tr></thead><tbody>
          {visibleRequests.map((request) => <tr key={request.id}><td><strong>{request.id}</strong></td><td>{request.employee}</td><td>{request.type}</td><td>{request.start}{request.end !== request.start ? ` — ${request.end}` : ""}</td><td><span className={`status-pill ${request.status === "Approved" ? "status-good" : request.status === "Pending" ? "status-warning" : "status-neutral"}`}><span />{request.status}</span></td><td><button className="row-action-link" type="button" onClick={() => setSelectedId(request.id)}>{request.status === "Pending" ? "Review" : "View"}</button></td></tr>)}
        </tbody></table></div>
        {visibleRequests.length === 0 && <p className="empty-state">No leave requests match this filter.</p>}
      </section>
      {selectedRequest && <section className="panel leave-review-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">REQUEST REVIEW · {selectedRequest.id}</span><h2>{selectedRequest.employee}</h2></div><button className="icon-button" type="button" aria-label="Close leave review" onClick={() => setSelectedId("")}><X size={16} /></button></div>
        <div className={`leave-conflict-note ${selectedRequest.conflict ? "leave-conflict-warning" : ""}`}>{selectedRequest.conflict ? "Potential conflict: check scheduled shifts and future appointments before approving." : "No conflicting shift or appointment is listed in this preview. Verify the live schedule before approving."}</div>
        {selectedRequest.status === "Pending" && <div className="leave-review-actions"><button className="button button-outline" type="button" onClick={() => decideRequest("Rejected")}>Reject</button><button className="button button-primary" type="button" onClick={() => decideRequest("Approved")} disabled={selectedRequest.conflict}><Check size={16} /> Approve</button></div>}
      </section>}
      {notice && <div className="toast" role="status">{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}

export default LeavesAndAvailability;
