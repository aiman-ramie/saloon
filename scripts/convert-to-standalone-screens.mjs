import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pagesRoot = path.join(root, "src", "pages");

function pascalCase(value) {
  return value.replace(/(^|[^a-zA-Z0-9])([a-zA-Z0-9])/g, (_, __, letter) => letter.toUpperCase()).replace(/[^a-zA-Z0-9]/g, "");
}

function kindFor(title) {
  if (/(form|create|add|update|change|upload|receive|assign|book a|check-in|checkout)/i.test(title)) return "form";
  if (/(dashboard|overview|reports|closing|shortcuts)/i.test(title)) return "overview";
  if (/(detail|profile|history|actions)/i.test(title)) return "detail";
  return "list";
}

function pageSource(route, category, title, kind) {
  const componentName = pascalCase(title);
  const q = JSON.stringify;

  if (kind === "form") {
    return `import React, { useState } from "react";
import { Check, X } from "lucide-react";

export const route = ${q(route)};
export const category = ${q(category)};
export const title = ${q(title)};

function ${componentName}() {
  const [notice, setNotice] = useState("");

  function submit(event) {
    event.preventDefault();
    setNotice("Changes saved successfully.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Complete the details below to update this record.</p></div></div>
      <section className="panel form-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">NEW RECORD</span><h2>{title}</h2></div><span className="form-step"><span>1</span> Details</span></div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <label className="form-field"><span>Name <b>*</b></span><input required placeholder="Enter name" /></label>
            <label className="form-field"><span>Category <b>*</b></span><select required defaultValue=""><option value="" disabled>Select category</option><option>Standard</option><option>Premium</option><option>Custom</option></select></label>
            <label className="form-field"><span>Phone number</span><input type="tel" placeholder="+92 300 1234567" /></label>
            <label className="form-field"><span>Email address</span><input type="email" placeholder="name@example.com" /></label>
            <label className="form-field"><span>Date</span><input type="date" /></label>
            <label className="form-field"><span>Status</span><select defaultValue="Active"><option>Active</option><option>Pending</option><option>Inactive</option></select></label>
            <label className="form-field"><span>Notes</span><textarea placeholder="Add notes for this record" /></label>
          </div>
          <div className="form-footer"><span>Fields marked <b>*</b> are required</span><div><button className="button button-quiet" type="button" onClick={() => setNotice("Changes discarded.")}>Cancel</button><button className="button button-primary" type="submit"><Check size={16} /> Save changes</button></div></div>
        </form>
      </section>
      {notice && <div className="toast" role="status"><Check size={17} />{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}

export default ${componentName};
`;
  }

  if (kind === "detail") {
    return `import React, { useState } from "react";
import { ArrowLeft, Check, Pencil, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const route = ${q(route)};
export const category = ${q(category)};
export const title = ${q(title)};

function ${componentName}() {
  const navigate = useNavigate();
  const [notice, setNotice] = useState("");

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><button className="back-link" type="button" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</button></div></div>
      <section className="panel detail-panel">
        <div className="detail-banner"><div className="avatar avatar-large">BS</div><div><span className="panel-kicker">{category}</span><h2>${title}</h2><p>Complete record overview</p></div><span className="status-pill status-good"><span /> Active</span></div>
        <div className="detail-actions"><button className="button button-outline" type="button" onClick={() => setNotice("Edit mode enabled.")}><Pencil size={15} /> Edit details</button><button className="button button-primary" type="button" onClick={() => setNotice("Action completed successfully.")}>Create new</button></div>
        <div className="detail-columns">
          <div><span className="panel-kicker">PRIMARY INFORMATION</span><DetailItem label="Name" value="Brandish Salon" /><DetailItem label="Reference" value="REF-2025-001" /><DetailItem label="Status" value="Active" /></div>
          <div><span className="panel-kicker">ACTIVITY</span><DetailItem label="Created" value="14 Jan 2025" /><DetailItem label="Last updated" value="Today, 10:30 AM" /><DetailItem label="Owner" value="Ayesha Khan" /></div>
        </div>
      </section>
      {notice && <div className="toast" role="status"><Check size={17} />{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}

function DetailItem({ label, value }) {
  return <div className="detail-item"><span>{label}</span><strong>{value}</strong></div>;
}

export default ${componentName};
`;
  }

  if (kind === "overview") {
    return `import React, { useState } from "react";
import { CalendarDays, CircleDollarSign, Search, Users } from "lucide-react";

export const route = ${q(route)};
export const category = ${q(category)};
export const title = ${q(title)};

function ${componentName}() {
  const [search, setSearch] = useState("");
  const rows = [
    ["Current period", "PKR 132,400", "PKR 128,000", "PKR 36,200", "Completed"],
    ["Previous period", "PKR 125,600", "PKR 120,200", "PKR 33,000", "Completed"],
    ["Earlier period", "PKR 118,200", "PKR 113,400", "PKR 31,500", "Completed"],
  ].filter((row) => row.join(" ").toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Monitor performance and recent activity.</p></div></div>
      <section className="stats-grid">
        <StatCard icon={<CalendarDays size={20} />} label="Current period" value="PKR 132K" note="12.8% increase" />
        <StatCard icon={<Users size={20} />} label="Records" value="124" note="This month" />
        <StatCard icon={<CircleDollarSign size={20} />} label="Collected" value="PKR 128K" note="Net total" />
      </section>
      <section className="panel records-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">AT A GLANCE</span><h2>Recent activity</h2></div></div>
        <div className="table-toolbar"><label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search records..." /></label></div>
        <div className="table-wrap"><table><thead><tr><th>Period</th><th>Invoiced</th><th>Collected</th><th>Expenses</th><th>Status</th></tr></thead><tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{index === 4 ? <span className="status-pill status-good"><span />{cell}</span> : cell}</td>)}</tr>)}</tbody></table></div>
      </section>
    </>
  );
}

function StatCard({ icon, label, value, note }) {
  return <article className="stat-card"><div className="stat-icon">{icon}</div><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div></article>;
}

export default ${componentName};
`;
  }

  return `import React, { useState } from "react";
import { Plus, Search } from "lucide-react";

export const route = ${q(route)};
export const category = ${q(category)};
export const title = ${q(title)};

function ${componentName}() {
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const rows = [
    ["REC-001", "Ayesha Khan", "Standard", "Active"],
    ["REC-002", "Bilal Ahmed", "Premium", "Active"],
    ["REC-003", "Sara Malik", "Standard", "Pending"],
    ["REC-004", "Omar Farooq", "Custom", "Active"],
  ].filter((row) => row.join(" ").toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Manage records and daily workspace activity.</p></div><div className="heading-actions"><button className="button button-primary" type="button" onClick={() => setNotice("New record form opened.")}><Plus size={16} /> Add record</button></div></div>
      <section className="stats-grid"><article className="stat-card"><div className="stat-copy"><span>Total records</span><strong>124</strong><small>Active workspace</small></div></article><article className="stat-card"><div className="stat-copy"><span>Updated today</span><strong>18</strong><small>Recent activity</small></div></article><article className="stat-card"><div className="stat-copy"><span>Pending</span><strong>06</strong><small>Needs review</small></div></article></section>
      <section className="panel records-panel"><div className="panel-heading panel-heading-row"><div><span className="panel-kicker">WORKSPACE</span><h2>{title} records</h2></div></div><div className="table-toolbar"><label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search records..." /></label></div><div className="table-wrap"><table><thead><tr><th>Reference</th><th>Name</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead><tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{index === 3 ? <span className="status-pill status-good"><span />{cell}</span> : cell}</td>)}<td><button className="row-action" type="button" onClick={() => setNotice("Opened " + row[0] + ".")}>•••</button></td></tr>)}</tbody></table></div></section>
      {notice && <div className="toast" role="status">{notice}</div>}
    </>
  );
}

export default ${componentName};
`;
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  let converted = 0;
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) converted += await walk(fullPath);
    else if (entry.isFile() && entry.name.endsWith(".jsx")) {
      const source = await readFile(fullPath, "utf8");
      if (!source.includes("createScreen")) continue;
      const route = source.match(/export const route = ([^;]+);/)?.[1];
      const category = source.match(/export const category = ([^;]+);/)?.[1];
      const title = source.match(/export const title = ([^;]+);/)?.[1];
      if (!route || !category || !title) continue;
      const titleValue = JSON.parse(title);
      const categoryValue = JSON.parse(category);
      const routeValue = JSON.parse(route);
      await writeFile(fullPath, pageSource(routeValue, categoryValue, titleValue, kindFor(titleValue)), "utf8");
      converted += 1;
    }
  }
  return converted;
}

const converted = await walk(pagesRoot);
console.log(`Converted ${converted} generic pages to standalone components.`);
