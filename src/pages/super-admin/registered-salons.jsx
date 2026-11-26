import "../../styles/pages/super-admin/registered-salons.css";
import React, { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { Link } from "react-router-dom";

export const route = "/super-admin/registered-salons";
export const category = "Super Admin";
export const title = "Registered Salons";

function RegisteredSalons() {
  const [search, setSearch] = useState("");
  const [packageFilter, setPackageFilter] = useState("All packages");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const summary = [["Registered salons","124","Platform total"],["Active","108","Current subscriptions"],["Expiring soon","12","Next 30 days"],["Expired","4","Read-only tenant access"]];
  const salons = [
    { id: "S-001", name: "Glow Studio", package: "Professional", expiry: "15 Mar 2027", status: "Expiring soon" },
    { id: "S-002", name: "Shear & Style", package: "Basic", expiry: "18 Mar 2027", status: "Expiring soon" },
    { id: "S-003", name: "Elite Salon", package: "Enterprise", expiry: "20 Mar 2027", status: "Active" },
    { id: "S-004", name: "Breeze Beauty", package: "Basic", expiry: "22 Mar 2027", status: "Expired" },
  ];
  const rows = useMemo(() => salons.filter((salon) => {
    const matchesText = Object.values(salon).join(" ").toLowerCase().includes(search.toLowerCase());
    const matchesPackage = packageFilter === "All packages" || salon.package === packageFilter;
    const matchesStatus = statusFilter === "All statuses" || salon.status === statusFilter;
    return matchesText && matchesPackage && matchesStatus;
  }), [packageFilter, salons, search, statusFilter]);

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Filter by package and subscription status together. Expired salons retain read-only access.</p></div><div className="heading-actions"><Link className="button button-primary" to="/super-admin/create-salon-and-assign-package"><Plus size={16} /> Create salon</Link></div></div>
      <section className="stats-grid registered-salon-stats">{summary.map(([label, value, note], index) => <article className="stat-card" key={label}><div className={`stat-icon stat-icon-${index % 3}`} /><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div></article>)}</section>
      <section className="panel records-panel registered-salons-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">PLATFORM TENANT DIRECTORY</span><h2>Registered salons</h2></div><span className="report-table-note">Demonstration rows · current package from subscription record</span></div>
        <div className="table-toolbar registered-salon-toolbar">
          <label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search salon name or ID" /></label>
          <label className="salon-filter">Package <select value={packageFilter} onChange={(event) => setPackageFilter(event.target.value)}><option>All packages</option><option>Basic</option><option>Professional</option><option>Enterprise</option></select></label>
          <label className="salon-filter">Status <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option><option>Active</option><option>Expiring soon</option><option>Expired</option></select></label>
        </div>
        <div className="table-wrap"><table><thead><tr>{["Salon ID","Salon","Package","Expires","Status","Actions"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>
          {rows.map((salon) => <tr key={salon.id}><td>{salon.id}</td><td><strong>{salon.name}</strong></td><td>{salon.package}</td><td>{salon.expiry}</td><td><span className={`status-pill ${salon.status === "Active" ? "status-good" : salon.status === "Expired" ? "status-danger" : "status-warning"}`}><span />{salon.status}</span></td><td><div className="salon-row-actions"><Link to="/super-admin/salon-details">Details</Link><Link to="/super-admin/renew-subscription-and-change-package">Renew</Link></div></td></tr>)}
          {rows.length === 0 && <tr><td className="empty-state" colSpan="6">No salons match both selected filters.</td></tr>}
        </tbody></table></div>
      </section>
    </>
  );
}

export default RegisteredSalons;
