import "../../styles/pages/front-desk-and-customers/customer-directory.css";
import React, { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { Link } from "react-router-dom";

export const route = "/front-desk-and-customers/customer-directory";
export const category = "Front Desk & Customers";
export const title = "Customer Directory";

const customers = [
  { id: "C-001", name: "Ayesha Khan", mobile: "+92 300 1234567", lastVisit: "20 Nov 2026", visits: 6 },
  { id: "C-002", name: "Bilal Ahmed", mobile: "+92 301 1234568", lastVisit: "18 Nov 2026", visits: 8 },
  { id: "C-003", name: "Sara Malik", mobile: "+92 302 1234569", lastVisit: "12 Nov 2026", visits: 5 },
  { id: "C-004", name: "Hina Abbas", mobile: "+92 304 1234571", lastVisit: "21 Nov 2026", visits: 16 },
];

function CustomerDirectory() {
  const [search, setSearch] = useState("");
  const visibleCustomers = useMemo(() => customers.filter((customer) =>
    Object.values(customer).join(" ").toLowerCase().includes(search.toLowerCase())), [search]);

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Search customer records, review visit history or start a new booking.</p></div><div className="heading-actions"><Link className="button button-primary" to="/front-desk-and-customers/add-customer"><Plus size={16} /> Add customer</Link></div></div>
      <section className="stats-grid customer-directory-stats">
        <article className="stat-card"><div className="stat-icon stat-icon-0" /><div className="stat-copy"><span>Customers listed</span><strong>{customers.length}</strong><small>Visible preview records</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-1" /><div className="stat-copy"><span>Returning customers</span><strong>{customers.filter((customer) => customer.visits > 1).length}</strong><small>At least one prior visit</small></div></article>
        <article className="stat-card"><div className="stat-icon stat-icon-2" /><div className="stat-copy"><span>Search results</span><strong>{visibleCustomers.length}</strong><small>Matches current search</small></div></article>
      </section>
      <section className="panel records-panel customer-directory-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">CUSTOMER REGISTER</span><h2>All customers</h2></div></div>
        <div className="table-toolbar"><label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, mobile or customer ID" /></label></div>
        <div className="table-wrap"><table><thead><tr><th>Customer</th><th>Mobile</th><th>Last visit</th><th>Total visits</th><th>Actions</th></tr></thead><tbody>
          {visibleCustomers.map((customer) => <tr key={customer.id}><td><strong>{customer.name}</strong><small className="customer-id">{customer.id}</small></td><td>{customer.mobile}</td><td>{customer.lastVisit}</td><td>{customer.visits}</td><td><div className="customer-row-actions"><Link to="/front-desk-and-customers/customer-history-and-visit-details" state={{ customerId: customer.id }}>History</Link><Link to="/front-desk-and-customers/book-a-service" state={{ customer: { id: customer.id, name: customer.name, mobile: customer.mobile } }}>Book</Link></div></td></tr>)}
          {visibleCustomers.length === 0 && <tr><td className="empty-state" colSpan="5">No customers match your search.</td></tr>}
        </tbody></table></div>
      </section>
    </>
  );
}

export default CustomerDirectory;
