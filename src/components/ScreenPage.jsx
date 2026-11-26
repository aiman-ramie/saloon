import React, { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  CircleDollarSign,
  Clock3,
  Download,
  Plus,
  Search,
  Scissors,
  Users,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const people = [
  ["Ayesha Khan", "Stylist", "0300 ••• 0147", "Today, 10:00 AM", "Confirmed"],
  ["Bilal Ahmed", "Therapist", "0301 ••• 0218", "Today, 11:00 AM", "Arrived"],
  ["Sara Malik", "Nail technician", "0302 ••• 0349", "Today, 12:30 PM", "Confirmed"],
  ["Omar Farooq", "Front desk", "0303 ••• 0450", "Today, 02:00 PM", "In service"],
  ["Hina Abbas", "Stylist", "0304 ••• 0561", "Today, 03:30 PM", "Completed"],
];
const products = [
  ["Conditioner", "PRD-1001", "3 units", "5 units", "Low stock"],
  ["Styling gel", "PRD-1002", "0 units", "3 units", "Out of stock"],
  ["Hair serum", "PRD-1003", "12 units", "4 units", "In stock"],
  ["Nourishing mask", "PRD-1004", "8 units", "5 units", "In stock"],
  ["Color protect shampoo", "PRD-1005", "2 units", "6 units", "Low stock"],
];
const finance = [
  ["31 Jan 2025", "PKR 132,400", "PKR 128,000", "PKR 36,200", "PKR 91,800"],
  ["30 Jan 2025", "PKR 125,600", "PKR 120,200", "PKR 33,000", "PKR 87,200"],
  ["29 Jan 2025", "PKR 118,200", "PKR 113,400", "PKR 31,500", "PKR 81,900"],
  ["28 Jan 2025", "PKR 120,800", "PKR 115,600", "PKR 34,000", "PKR 81,600"],
  ["27 Jan 2025", "PKR 98,700", "PKR 93,200", "PKR 29,800", "PKR 63,400"],
];
const employees = [
  ["EMP-001", "Ayesha Khan", "Stylist", "+92 300 1234567", "Active"],
  ["EMP-002", "Bilal Ahmed", "Therapist", "+92 301 1234568", "Active"],
  ["EMP-003", "Sara Malik", "Nail Technician", "+92 302 1234569", "Active"],
  ["EMP-004", "Imran Raza", "Front Desk", "+92 303 1234570", "On leave"],
  ["EMP-005", "Hina Butt", "Stylist", "+92 304 1234571", "Active"],
];
const salons = [
  ["Glow Studio", "Professional", "Mar 15, 2025", "Expiring soon"],
  ["Shear & Style", "Basic", "Mar 18, 2025", "Expiring soon"],
  ["Elite Salon", "Enterprise", "Mar 20, 2025", "Active"],
  ["Breeze Beauty", "Basic", "Mar 22, 2025", "Expiring soon"],
  ["Urban Cuts", "Professional", "Mar 25, 2025", "Active"],
];
const services = [
  ["Signature haircut", "45 min", "PKR 2,500", "Active"],
  ["Hair coloring", "90 min", "PKR 8,500", "Active"],
  ["Manicure & spa", "60 min", "PKR 3,200", "Active"],
  ["Deep conditioning", "30 min", "PKR 1,800", "Active"],
  ["Blow dry & styling", "40 min", "PKR 2,000", "Inactive"],
];
const bars = [48, 69, 58, 83, 75, 91, 77, 96, 68, 87, 72, 100];

export function createScreen(config) {
  function Page() {
    return <ScreenPage {...config} />;
  }
  Page.displayName = config.title.replace(/\s+/g, "") + "Page";
  return Page;
}

function getTableData(category, title) {
  const normalized = `${category} ${title}`.toLowerCase();
  if (normalized.includes("employee") || normalized.includes("salary") || normalized.includes("attendance") || normalized.includes("leave") || normalized.includes("shift")) {
    return { headers: ["ID", "Name", "Role", "Contact", "Status"], rows: employees };
  }
  if (normalized.includes("product") || normalized.includes("stock") || normalized.includes("inventory")) {
    return { headers: ["Product", "SKU", "On hand", "Minimum", "Status"], rows: products };
  }
  if (normalized.includes("salon") || normalized.includes("subscription") || normalized.includes("package")) {
    return { headers: ["Salon", "Plan", "Renewal", "Status"], rows: salons };
  }
  if (normalized.includes("service")) {
    return { headers: ["Service", "Duration", "Price", "Status"], rows: services };
  }
  if (normalized.includes("finance") || normalized.includes("expense") || normalized.includes("sales") || normalized.includes("report") || normalized.includes("closing")) {
    return { headers: ["Date", "Invoiced", "Collected", "Expenses", "Net inflow"], rows: finance };
  }
  return { headers: ["Customer", "Service / role", "Mobile number", "Time", "Status"], rows: people };
}

function getStats(category, title) {
  const normalized = `${category} ${title}`.toLowerCase();
  if (normalized.includes("inventory") || normalized.includes("stock") || normalized.includes("product")) {
    return [["Active products", "18", "18%"], ["Low stock", "02", "Needs attention"], ["Out of stock", "01", "View alerts"]];
  }
  if (normalized.includes("employee") || normalized.includes("attendance") || normalized.includes("leave") || normalized.includes("shift")) {
    return [["Employees", "12", "8%"], ["Working today", "09", "On schedule"], ["On leave", "01", "Today"]];
  }
  if (normalized.includes("finance") || normalized.includes("expense") || normalized.includes("sales") || normalized.includes("report") || normalized.includes("closing")) {
    return [["Invoiced", "PKR 1.48M", "12.8%"], ["Net collections", "PKR 1.42M", "8.4%"], ["Finalized expenses", "PKR 382K", "This month"]];
  }
  if (normalized.includes("salon") || normalized.includes("subscription") || normalized.includes("package")) {
    return [["Registered salons", "124", "12 new"], ["Active subscriptions", "108", "87% active"], ["Expiring soon", "12", "Next 30 days"]];
  }
  return [["Appointments", "08", "Today"], ["Free chairs", "02", "Available now"], ["Net collections", "PKR 12,400", "Today's total"]];
}

function ScreenPage({ category, title, kind }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const table = useMemo(() => getTableData(category, title), [category, title]);
  const filteredRows = table.rows.filter((row) => row.join(" ").toLowerCase().includes(search.toLowerCase()));
  const formMode = kind === "form";
  const detailMode = kind === "detail";
  const overviewMode = kind === "overview";
  const addCustomerRoute = category === "Front Desk & Customers"
    && /receptionist dashboard|customer directory/i.test(title);
  const stats = getStats(category, title);
  const singular = title.replace(/(directory|register|catalog|history|details|report|overview|management|schedule|appointments|and availability|and closures|and reminders|and visit details)/i, "").trim() || "record";
  const formFields = getFields(category, title);

  function showNotice(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3000);
  }

  function submitForm(event) {
    event.preventDefault();
    setModalOpen(false);
    showNotice(`${singular} saved successfully.`);
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">{category}</div>
          <h1>{title}</h1>
          <p>Manage your salon operations, records, and daily activity.</p>
        </div>
        <div className="heading-actions">
          <button className="button button-outline" onClick={() => showNotice("Report prepared for download.")}><Download size={16} /> Export</button>
          <button className="button button-primary" onClick={() => addCustomerRoute ? navigate("/front-desk-and-customers/add-customer") : setModalOpen(true)}><Plus size={17} /> {formMode ? "Create new" : addCustomerRoute ? "Add customer" : `Add ${singular.toLowerCase()}`}</button>
        </div>
      </div>

      {(overviewMode || !formMode) && (
        <section className="stats-grid" aria-label="Summary">
          {stats.map(([label, value, note], index) => {
            const Icon = [CalendarDays, Users, CircleDollarSign][index];
            return (
              <article className="stat-card" key={label}>
                <div className={`stat-icon stat-icon-${index}`}><Icon size={20} /></div>
                <div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{index === 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{note}</small></div>
                <span className="stat-decoration">{String(index + 1).padStart(2, "0")}</span>
              </article>
            );
          })}
        </section>
      )}

      {formMode ? (
        <section className="panel form-panel">
          <div className="panel-heading">
            <div><span className="panel-kicker">NEW RECORD</span><h2>{title}</h2><p>Enter the details below to continue.</p></div>
            <span className="form-step"><span>1</span> Details</span>
          </div>
          <form onSubmit={submitForm}>
            <div className="form-grid">
              {formFields.map((field) => <Field key={field.label} {...field} />)}
            </div>
            {/(password)/i.test(title) && <label className="check-row"><input type="checkbox" required /> I confirm these account changes.</label>}
            <div className="form-footer"><span>Fields marked <b>*</b> are required</span><div><button className="button button-quiet" type="button" onClick={() => showNotice("Changes discarded.")}>Cancel</button><button className="button button-primary" type="submit"><Check size={16} /> Save changes</button></div></div>
          </form>
        </section>
      ) : detailMode ? (
        <DetailView title={title} category={category} onAction={showNotice} />
      ) : (
        <div className={`content-grid ${overviewMode ? "" : "content-grid-single"}`}>
          <section className="panel records-panel">
            <div className="panel-heading panel-heading-row">
              <div><span className="panel-kicker">{overviewMode ? "AT A GLANCE" : "WORKSPACE"}</span><h2>{overviewMode ? "Today's activity" : `${title} records`}</h2></div>
              <button className="text-button" onClick={() => showNotice("Showing the latest records.")}>View all <ArrowRight size={15} /></button>
            </div>
            <div className="table-toolbar">
              <label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search records..." /></label>
              <button className="button button-filter" onClick={() => showNotice("Showing all statuses.")}>All statuses <ChevronDown size={15} /></button>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr>{table.headers.map((header) => <th key={header}>{header}</th>)}<th aria-label="Actions" /></tr></thead>
                <tbody>
                  {filteredRows.map((row, rowIndex) => (
                    <tr key={`${row[0]}-${rowIndex}`}>
                      {row.map((cell, cellIndex) => <td key={cellIndex}>{cellIndex === row.length - 1 ? <span className={`status-pill ${statusClass(cell)}`}><span />{cell}</span> : cellIndex === 0 ? <strong>{cell}</strong> : cell}</td>)}
                      <td><button className="row-action" aria-label={`View ${row[0]}`} onClick={() => showNotice(`Opened ${row[0]}.`)}>•••</button></td>
                    </tr>
                  ))}
                  {filteredRows.length === 0 && <tr><td className="empty-state" colSpan={table.headers.length + 1}>No matching records. Try another search.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="table-footer"><span>Showing {filteredRows.length} of {table.rows.length} records</span><div className="pagination"><button disabled>Previous</button><button className="page-current">1</button><button onClick={() => showNotice("You're viewing the latest sample records.")}>2</button><button onClick={() => showNotice("You're viewing the latest sample records.")}>Next <ArrowRight size={13} /></button></div></div>
          </section>
          {overviewMode && <aside className="right-rail">
            <section className="panel appointments-card">
              <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">LIVE FLOOR</span><h2>Chair availability</h2></div><span className="live-tag"><span /> Live</span></div>
              <div className="chair-grid">{["Chair 01", "Chair 02", "Chair 03", "Chair 04"].map((chair, index) => <button className={`chair-card chair-${index}`} key={chair} onClick={() => showNotice(`${chair} selected.`)}><span className="chair-symbol"><Scissors size={18} /></span><span><strong>{chair}</strong><small>{["In service", "Booked", "Available", "Available"][index]}</small></span></button>)}</div>
            </section>
            <section className="panel chart-card"><div className="panel-heading"><span className="panel-kicker">THIS WEEK</span><h2>Salon activity</h2><p>Appointments and visits</p></div><div className="chart-bars">{bars.map((height, index) => <div className="chart-column" key={index}><span style={{ height: `${height}%` }} /><small>{["M", "T", "W", "T", "F", "S", "S", "M", "T", "W", "T", "F"][index]}</small></div>)}</div><div className="chart-legend"><span /> Appointments <b>+12.8%</b></div></section>
          </aside>}
        </div>
      )}

      {notice && <div className="toast" role="status"><Check size={17} />{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
      {modalOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-heading"><div><span className="panel-kicker">QUICK ACTION</span><h2 id="modal-title">{formMode ? title : `Add ${singular.toLowerCase()}`}</h2></div><button className="icon-button" onClick={() => setModalOpen(false)} aria-label="Close"><X size={18} /></button></div><form onSubmit={submitForm}><div className="form-grid">{formFields.slice(0, 4).map((field) => <Field key={field.label} {...field} />)}</div><div className="form-footer"><button className="button button-quiet" type="button" onClick={() => setModalOpen(false)}>Cancel</button><button className="button button-primary" type="submit"><Check size={16} /> Save record</button></div></form></section></div>}
    </>
  );
}

function statusClass(value) {
  const normalized = value.toLowerCase();
  if (/active|confirmed|arrived|completed|in service|in stock/.test(normalized)) return "status-good";
  if (/low|expiring|leave/.test(normalized)) return "status-warning";
  if (/out of stock|inactive|cancel/.test(normalized)) return "status-danger";
  return "status-neutral";
}

function getFields(category, title) {
  const type = `${category} ${title}`.toLowerCase();
  if (type.includes("customer")) return [
    { label: "Full name", placeholder: "e.g. Ayesha Khan", required: true },
    { label: "Mobile number", type: "tel", placeholder: "+92 300 1234567", required: true },
    { label: "Email address", type: "email", placeholder: "name@example.com" },
    { label: "Date of birth", type: "date" },
    { label: "Preferred contact method", type: "select", options: ["Call", "SMS", "WhatsApp", "Email"] },
    { label: "Customer notes", type: "textarea", placeholder: "Preferences, allergies, or other helpful notes" },
  ];
  if (type.includes("employee")) return [
    { label: "Full name", placeholder: "e.g. Ayesha Khan", required: true },
    { label: "Role", type: "select", options: ["Stylist", "Therapist", "Front desk", "Nail technician"], required: true },
    { label: "Phone number", placeholder: "+92 300 1234567", required: true },
    { label: "Email address", type: "email", placeholder: "name@salon.com" },
    { label: "Start date", type: "date" },
    { label: "Monthly salary", type: "number", placeholder: "0.00" },
  ];
  if (type.includes("product") || type.includes("stock")) return [
    { label: "Product name", placeholder: "Enter product name", required: true },
    { label: "SKU", placeholder: "e.g. PRD-1001" },
    { label: "Quantity", type: "number", placeholder: "0", required: true },
    { label: "Minimum stock", type: "number", placeholder: "0" },
    { label: "Unit cost", type: "number", placeholder: "0.00" },
    { label: "Supplier", placeholder: "Supplier name" },
  ];
  if (type.includes("expense") || type.includes("float") || type.includes("salary payment")) return [
    { label: "Description", placeholder: "Add a short description", required: true },
    { label: "Category", type: "select", options: ["Supplies", "Rent", "Utilities", "Salary", "Other"], required: true },
    { label: "Amount (PKR)", type: "number", placeholder: "0.00", required: true },
    { label: "Date", type: "date", required: true },
    { label: "Payment method", type: "select", options: ["Cash", "Card", "Bank transfer"] },
    { label: "Notes", placeholder: "Optional notes" },
  ];
  if (type.includes("salon") || type.includes("profile")) return [
    { label: "Salon name", placeholder: "Enter salon name", required: true },
    { label: "Phone number", placeholder: "+92 300 1234567", required: true },
    { label: "Email address", type: "email", placeholder: "hello@salon.com" },
    { label: "Address", placeholder: "Street and area" },
    { label: "City", placeholder: "City" },
    { label: "Country", placeholder: "Country" },
  ];
  if (type.includes("service")) return [
    { label: "Service name", placeholder: "Enter service name", required: true },
    { label: "Category", type: "select", options: ["Hair", "Nails", "Skin", "Other"], required: true },
    { label: "Duration (minutes)", type: "number", placeholder: "30", required: true },
    { label: "Price (PKR)", type: "number", placeholder: "0.00", required: true },
    { label: "Assigned staff", type: "select", options: ["Any available", "Ayesha Khan", "Bilal Ahmed"] },
    { label: "Description", placeholder: "Describe this service" },
  ];
  return [
    { label: "Customer name", placeholder: "Enter full name", required: true },
    { label: "Mobile number", placeholder: "+92 300 1234567", required: true },
    { label: "Service", type: "select", options: ["Signature haircut", "Hair coloring", "Manicure & spa"], required: true },
    { label: "Date", type: "date", required: true },
    { label: "Time", type: "time", required: true },
    { label: "Assigned staff", type: "select", options: ["Any available", "Ayesha Khan", "Bilal Ahmed"] },
  ];
}

function Field({ label, type = "text", placeholder, options, required }) {
  return <label className="form-field"><span>{label}{required && <b> *</b>}</span>{type === "select" ? <select required={required} defaultValue=""><option value="" disabled>Select {label.toLowerCase()}</option>{options.map((option) => <option key={option}>{option}</option>)}</select> : type === "textarea" ? <textarea placeholder={placeholder} required={required} /> : <input type={type} placeholder={placeholder} required={required} />}</label>;
}

function DetailView({ title, category, onAction }) {
  return <section className="panel detail-panel"><div className="detail-banner"><div className="avatar avatar-large">BS</div><div><span className="panel-kicker">{category.toUpperCase()}</span><h2>{title.replace(/details|profile|history|actions/ig, "").trim() || "Salon record"}</h2><p>Customer and salon record overview</p></div><span className="status-pill status-good"><span /> Active</span></div><div className="detail-actions"><button className="button button-outline" onClick={() => onAction("Edit mode enabled.")}>Edit details</button><button className="button button-primary" onClick={() => onAction("A new booking has been started.")}><Plus size={16} /> Create booking</button></div><div className="detail-columns"><div><span className="panel-kicker">CONTACT INFORMATION</span><DetailItem label="Phone number" value="+92 300 123 4567" /><DetailItem label="Email address" value="hello@brandishsalon.com" /><DetailItem label="Location" value="Gulberg III, Lahore" /></div><div><span className="panel-kicker">RECENT ACTIVITY</span><DetailItem label="Last visit" value="Today, 10:00 AM" /><DetailItem label="Completed visits" value="12 visits" /><DetailItem label="Lifetime value" value="PKR 48,500" /></div></div><div className="detail-history"><div><span className="panel-kicker">RECENT VISITS</span><h3>Visit history</h3></div>{people.slice(0, 3).map((person, index) => <div className="history-row" key={person[0]}><span className="history-date">0{index + 8}<small>FEB</small></span><div><strong>{person[0]}</strong><span>{person[1]} · {person[3]}</span></div><span className="history-amount">PKR {["2,500", "3,200", "1,800"][index]}</span></div>)}</div></section>;
}

function DetailItem({ label, value }) {
  return <div className="detail-item"><span>{label}</span><strong>{value}</strong></div>;
}
