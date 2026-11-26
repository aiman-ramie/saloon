import "../../styles/pages/front-desk-and-customers/customer-history-and-visit-details.css";
import React, { useMemo, useState } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export const route = "/front-desk-and-customers/customer-history-and-visit-details";
export const category = "Front Desk & Customers";
export const title = "Customer History and Visit Details";

const customers = [
  {
    id: "C-001", name: "Ayesha Khan", mobile: "0300 1234567", totalVisits: 6, latest: "20 Nov 2026", lifetimePaid: 14700,
    visits: [
      ["V-101","20 Nov 2026","Haircut","Rafiq Ahmad","PKR 1,500","Completed"],
      ["V-098","15 Nov 2026","Facial","Mitu Islam","PKR 2,500","Completed"],
      ["V-092","06 Nov 2026","Hair color","Ayesha Khan","PKR 4,500","Completed"],
    ],
  },
  {
    id: "C-002", name: "Bilal Ahmed", mobile: "0301 1234568", totalVisits: 8, latest: "18 Nov 2026", lifetimePaid: 22600,
    visits: [
      ["V-100","18 Nov 2026","Haircut and beard trim","Rafiq Ahmad","PKR 2,200","Completed"],
      ["V-095","02 Nov 2026","Hair treatment","Ayesha Khan","PKR 3,800","Completed"],
    ],
  },
  {
    id: "C-003", name: "Sara Malik", mobile: "0302 1234569", totalVisits: 5, latest: "12 Nov 2026", lifetimePaid: 11800,
    visits: [
      ["V-099","12 Nov 2026","Manicure & spa","Sara Noor","PKR 3,200","Completed"],
      ["V-088","28 Oct 2026","Classic facial","Mitu Islam","PKR 4,500","Completed"],
    ],
  },
  {
    id: "C-004", name: "Hina Abbas", mobile: "0304 1234571", totalVisits: 16, latest: "21 Nov 2026", lifetimePaid: 38900,
    visits: [
      ["V-103","21 Nov 2026","Deep conditioning","Ayesha Khan","PKR 1,800","Completed"],
      ["V-097","09 Nov 2026","Hair color","Ayesha Khan","PKR 4,500","Completed"],
      ["V-091","30 Oct 2026","Manicure & spa","Sara Noor","PKR 3,200","Completed"],
    ],
  },
];

function CustomerHistoryAndVisitDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedId, setSelectedId] = useState(location.state?.customerId || customers[0].id);
  const [search, setSearch] = useState("");
  const selectedCustomer = customers.find((customer) => customer.id === selectedId) || customers[0];
  const visibleCustomers = useMemo(() => customers.filter((customer) =>
    `${customer.name} ${customer.mobile} ${customer.id}`.toLowerCase().includes(search.toLowerCase())), [search]);

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><button className="back-link" type="button" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</button></div><div className="heading-actions"><Link className="button button-outline" to="/front-desk-and-customers/customer-directory">Customer directory</Link><Link className="button button-primary" to="/front-desk-and-customers/book-a-service" state={{ customer: { id: selectedCustomer.id, name: selectedCustomer.name, mobile: selectedCustomer.mobile } }}>Rebook customer</Link></div></div>
      <div className="customer-history-browser">
        <aside className="panel customer-picker">
          <div className="panel-heading"><span className="panel-kicker">CUSTOMERS</span><h2>Select a customer</h2></div>
          <label className="input-search customer-picker-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name or mobile" /></label>
          <div className="customer-picker-list">{visibleCustomers.map((customer) => <button className={`customer-picker-item ${selectedCustomer.id === customer.id ? "customer-picker-item-active" : ""}`} type="button" key={customer.id} onClick={() => setSelectedId(customer.id)}>
            <span className="avatar">{customer.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><span className="customer-picker-copy"><strong>{customer.name}</strong><small>{customer.mobile}</small></span><small className="customer-picker-visits">{customer.totalVisits}</small>
          </button>)}</div>
          {visibleCustomers.length === 0 && <p className="empty-state">No customers match your search.</p>}
        </aside>
        <section className="panel customer-history-panel">
          <div className="detail-banner"><div className="avatar avatar-large">{selectedCustomer.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</div><div><span className="panel-kicker">CUSTOMER {selectedCustomer.id}</span><h2>{selectedCustomer.name}</h2><p>Mobile {selectedCustomer.mobile} · Demonstration profile</p></div><span className="status-pill status-good"><span />Active customer</span></div>
          <section className="stats-grid customer-history-stats">
            {[["Total visits",String(selectedCustomer.totalVisits)],["Latest visit",selectedCustomer.latest],["Lifetime paid",`PKR ${selectedCustomer.lifetimePaid.toLocaleString()}`]].map(([label, value]) => <article className="stat-card" key={label}><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>Based on paid activity</small></div></article>)}
          </section>
          <div className="panel-heading"><span className="panel-kicker">READ-ONLY RECORD</span><h2>Paid visit history</h2><p>Cancelled bookings and visits without service are excluded. Historical visits and receipts cannot be edited here.</p></div>
          <div className="table-wrap"><table><thead><tr>{["Visit ID","Date","Services","Employee","Paid amount","Status","Actions"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>
            {selectedCustomer.visits.map((visit) => <tr key={visit[0]}>{visit.map((cell, index) => <td key={index}>{index === 5 ? <span className="status-pill status-good"><span />{cell}</span> : cell}</td>)}<td><button className="text-button" type="button" title={`Read-only receipt for ${visit[0]}`}>Open receipt</button></td></tr>)}
          </tbody></table></div>
        </section>
      </div>
    </>
  );
}

export default CustomerHistoryAndVisitDetails;
