import "../../styles/pages/services-and-inventory/stock-history.css";
import React, { useMemo, useState } from "react";
import { Search, X } from "lucide-react";

export const route = "/services-and-inventory/stock-history";
export const category = "Services & Inventory";
export const title = "Stock History";

function StockHistory() {
  const [search, setSearch] = useState("");
  const [reference, setReference] = useState(null);
  const movements = [
    { id: "SM-101", date: "20 Nov 2026", sku: "SKU-100", product: "Hair serum", type: "Receipt", change: "+20", balance: "60", reference: "GRN-48", reason: "Supplier delivery", actor: "Ayesha Khan" },
    { id: "SM-102", date: "20 Nov 2026", sku: "SKU-101", product: "Shampoo", type: "Retail sale", change: "-2", balance: "22", reference: "INV-104", reason: "Ticket checkout", actor: "Sara Malik" },
    { id: "SM-103", date: "20 Nov 2026", sku: "SKU-100", product: "Hair serum", type: "Service use", change: "-1", balance: "59", reference: "TK-1042", reason: "Service ticket", actor: "Rafiq Ahmad" },
    { id: "SM-104", date: "21 Nov 2026", sku: "SKU-102", product: "Hair color", type: "Correction", change: "-2", balance: "8", reference: "ADJ-104", reason: "Damaged stock", actor: "Ayesha Khan" },
  ];
  const filteredMovements = useMemo(
    () => movements.filter((movement) => Object.values(movement).join(" ").toLowerCase().includes(search.toLowerCase())),
    [movements, search],
  );

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Auditable stock movements with a read-only link to each source record.</p></div></div>
      <section className="panel records-panel stock-ledger">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">MOVEMENT LEDGER</span><h2>Stock movement history</h2><p>Every balance change is represented by a dated movement.</p></div></div>
        <div className="table-toolbar">
          <label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search product, SKU or reference" /></label>
          <div className="stock-filter-row">
            <label className="stock-filter">Product <select defaultValue="all"><option value="all">All products</option><option>Hair serum</option><option>Shampoo</option><option>Hair color</option></select></label>
            <label className="stock-filter">Movement <select defaultValue="all"><option value="all">All movements</option><option>Receipt</option><option>Retail sale</option><option>Correction</option></select></label>
            <label className="stock-filter">From <input type="date" /></label>
            <label className="stock-filter">To <input type="date" /></label>
          </div>
        </div>
        <div className="table-wrap"><table><thead><tr>{["Movement ID","Date","Product / SKU","Type","Change","Balance","Reference"].map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>
          {filteredMovements.map((movement) => <tr key={movement.id}><td><strong>{movement.id}</strong></td><td>{movement.date}</td><td><strong>{movement.product}</strong><br /><small>{movement.sku}</small></td><td><span className="status-pill status-neutral">{movement.type}</span></td><td className={movement.change.startsWith("-") ? "stock-negative" : "stock-positive"}>{movement.change}</td><td>{movement.balance}</td><td><button className="text-button" type="button" onClick={() => setReference(movement)}>{movement.reference}</button></td></tr>)}
          {filteredMovements.length === 0 && <tr><td className="empty-state" colSpan="7">No stock movements match these filters.</td></tr>}
        </tbody></table></div>
        <div className="table-footer"><span>Demonstration records · connected ledger data will replace these examples.</span></div>
      </section>
      {reference && <div className="modal-backdrop" role="presentation" onClick={() => setReference(null)}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="stock-reference-title" onClick={(event) => event.stopPropagation()}>
        <div className="modal-heading"><div><span className="panel-kicker">READ-ONLY SOURCE DETAIL</span><h2 id="stock-reference-title">{reference.reference}</h2></div><button className="icon-button" type="button" onClick={() => setReference(null)} aria-label="Close reference"><X size={16} /></button></div>
        <div className="detail-columns"><div><DetailItem label="Movement" value={reference.id} /><DetailItem label="Product / SKU" value={`${reference.product} · ${reference.sku}`} /><DetailItem label="Quantity change" value={reference.change} /></div><div><DetailItem label="Reason" value={reference.reason} /><DetailItem label="Date" value={reference.date} /><DetailItem label="Recorded by" value={reference.actor} /></div></div>
      </section></div>}
    </>
  );
}

function DetailItem({ label, value }) {
  return <div className="detail-item"><span>{label}</span><strong>{value}</strong></div>;
}

export default StockHistory;
