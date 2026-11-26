import "../../styles/pages/salon-settings/chairs-management.css";
import React, { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { Link } from "react-router-dom";

export const route = "/salon-settings/chairs-management";
export const category = "Salon Settings";
export const title = "Chairs Management";

const initialChairs = [
  { name: "Chair 01", code: "CHR-001", type: "Styling", area: "Main floor", status: "Active" },
  { name: "Chair 02", code: "CHR-002", type: "Styling", area: "Main floor", status: "Active" },
  { name: "Chair 03", code: "CHR-003", type: "Shampoo", area: "Wash area", status: "Active" },
  { name: "Chair 04", code: "CHR-004", type: "Treatment", area: "Room 1", status: "Maintenance" },
  { name: "Chair 05", code: "CHR-005", type: "Nail station", area: "Main floor", status: "Inactive" },
];

function ChairsManagement() {
  const [chairs, setChairs] = useState(initialChairs);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All statuses");
  const [notice, setNotice] = useState("");
  const visibleChairs = useMemo(() => chairs.filter((chair) => {
    const matchesText = Object.values(chair).join(" ").toLowerCase().includes(search.toLowerCase());
    return matchesText && (filter === "All statuses" || chair.status === filter);
  }), [chairs, search, filter]);
  const activeCount = chairs.filter((chair) => chair.status === "Active").length;
  const unavailableCount = chairs.length - activeCount;

  function toggleChair(chair) {
    if (chair.status === "Maintenance") {
      setNotice("Resolve maintenance and confirm the chair is ready before reactivating it.");
      return;
    }
    if (chair.status === "Active") {
      setNotice("Before deactivating a chair, reassign all future bookings. This preview cannot verify conflicts.");
      return;
    }
    setChairs((current) => current.map((item) => item.code === chair.code ? { ...item, status: "Active" } : item));
    setNotice("Preview only. Chair status changed on this screen and was not saved.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Configure salon chair names, types, areas and operational availability.</p></div><div className="heading-actions"><Link className="button button-primary" to="/salon-settings/chair-form"><Plus size={16} /> Add chair</Link></div></div>
      <section className="stats-grid chair-management-stats">
        <article className="stat-card"><div className="stat-icon stat-icon-0" /><div className="stat-copy"><span>Registered chairs</span><strong>{chairs.length}</strong><small>Across service areas</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-1" /><div className="stat-copy"><span>Active</span><strong>{activeCount}</strong><small>Available for assignment</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-2" /><div className="stat-copy"><span>Unavailable</span><strong>{unavailableCount}</strong><small>Maintenance or inactive</small></div></article>
      </section>
      <section className="panel records-panel chair-management-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">CHAIR REGISTER</span><h2>Chair configuration</h2></div></div>
        <div className="table-toolbar">
          <label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search chair, code or area" /></label>
          <select aria-label="Filter chairs by status" value={filter} onChange={(event) => setFilter(event.target.value)}><option>All statuses</option><option>Active</option><option>Maintenance</option><option>Inactive</option></select>
        </div>
        <div className="table-wrap"><table><thead><tr><th>Chair</th><th>Code</th><th>Type</th><th>Area</th><th>Status</th><th>Actions</th></tr></thead><tbody>
          {visibleChairs.map((chair) => <tr key={chair.code}><td><strong>{chair.name}</strong></td><td>{chair.code}</td><td>{chair.type}</td><td>{chair.area}</td><td><span className={`status-pill ${chair.status === "Active" ? "status-good" : chair.status === "Maintenance" ? "status-warning" : "status-neutral"}`}><span />{chair.status}</span></td><td><div className="chair-management-actions"><Link className="row-action-link" to="/salon-settings/chair-form">Edit</Link><button className="row-action-link" type="button" onClick={() => toggleChair(chair)}>{chair.status === "Inactive" ? "Reactivate" : "Availability"}</button></div></td></tr>)}
        </tbody></table></div>
        {visibleChairs.length === 0 && <p className="empty-state">No chairs match these filters.</p>}
        <p className="chair-management-help">Operational free/busy state is shown on Chairs and Live Floor. Do not deactivate chairs with unresolved future appointments.</p>
      </section>
      {notice && <div className="toast" role="status">{notice}</div>}
    </>
  );
}

export default ChairsManagement;
