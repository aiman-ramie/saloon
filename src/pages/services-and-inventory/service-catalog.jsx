import "../../styles/pages/services-and-inventory/service-catalog.css";
import React, { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { Link } from "react-router-dom";

export const route = "/services-and-inventory/service-catalog";
export const category = "Services & Inventory";
export const title = "Service Catalog";

const initialServices = [
  { name: "Signature haircut", category: "Hair", duration: 45, price: 2500, status: "Active" },
  { name: "Hair coloring", category: "Hair", duration: 90, price: 8500, status: "Active" },
  { name: "Manicure & spa", category: "Nails", duration: 60, price: 3200, status: "Active" },
  { name: "Deep conditioning", category: "Hair", duration: 30, price: 1800, status: "Inactive" },
  { name: "Classic facial", category: "Skin", duration: 60, price: 4500, status: "Active" },
];

function ServiceCatalog() {
  const [services, setServices] = useState(initialServices);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All categories");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [notice, setNotice] = useState("");
  const activeCount = services.filter((service) => service.status === "Active").length;
  const inactiveCount = services.length - activeCount;
  const categories = [...new Set(services.map((service) => service.category))];
  const visibleServices = useMemo(() => services.filter((service) => {
    const matchesSearch = Object.values(service).join(" ").toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "All categories" || service.category === categoryFilter;
    const matchesStatus = statusFilter === "All statuses" || service.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  }), [services, search, categoryFilter, statusFilter]);

  function toggleAvailability(name) {
    setServices((current) => current.map((service) => service.name === name
      ? { ...service, status: service.status === "Active" ? "Inactive" : "Active" }
      : service));
    setNotice("Preview only. Service availability changed on this screen and was not saved.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Manage service descriptions, categories, duration, price and booking availability.</p></div><div className="heading-actions"><Link className="button button-primary" to="/services-and-inventory/create-service"><Plus size={16} /> Add service</Link></div></div>
      <section className="stats-grid service-stats">
        <article className="stat-card"><div className="stat-icon stat-icon-0" /><div className="stat-copy"><span>Catalog services</span><strong>{services.length}</strong><small>Listed in this preview</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-1" /><div className="stat-copy"><span>Active</span><strong>{activeCount}</strong><small>Available for booking</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-2" /><div className="stat-copy"><span>Inactive</span><strong>{inactiveCount}</strong><small>Hidden from new booking</small></div></article>
      </section>
      <section className="panel records-panel service-catalog-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">SERVICE REGISTER</span><h2>Services and prices</h2></div></div>
        <div className="table-toolbar">
          <label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search service or category" /></label>
          <select aria-label="Filter by category" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option>All categories</option>{categories.map((categoryName) => <option key={categoryName}>{categoryName}</option>)}</select>
          <select aria-label="Filter by availability" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option><option>Active</option><option>Inactive</option></select>
        </div>
        <div className="table-wrap"><table><thead><tr><th>Service</th><th>Category</th><th>Duration</th><th>Price</th><th>Availability</th><th>Actions</th></tr></thead>
          <tbody>{visibleServices.map((service) => <tr key={service.name}><td><strong>{service.name}</strong></td><td>{service.category}</td><td>{service.duration} min</td><td>PKR {service.price.toLocaleString()}</td><td><span className={`status-pill ${service.status === "Active" ? "status-good" : "status-neutral"}`}><span />{service.status}</span></td><td><div className="service-actions"><Link className="row-action-link" to="/services-and-inventory/create-service">Edit</Link><button className="row-action-link" type="button" onClick={() => toggleAvailability(service.name)}>{service.status === "Active" ? "Disable" : "Enable"}</button></div></td></tr>)}</tbody>
        </table></div>
        {visibleServices.length === 0 && <p className="empty-state">No services match these filters.</p>}
      </section>
      {notice && <div className="toast" role="status">{notice}</div>}
    </>
  );
}

export default ServiceCatalog;
