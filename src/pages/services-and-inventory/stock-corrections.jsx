import "../../styles/pages/services-and-inventory/stock-corrections.css";
import React, { useState } from "react";
import { AlertCircle, Check, X } from "lucide-react";

export const route = "/services-and-inventory/stock-corrections";
export const category = "Services & Inventory";
export const title = "Stock Corrections";

function StockCorrections() {
  const [notice, setNotice] = useState("");
  const [productSku, setProductSku] = useState("SKU-102");
  const [direction, setDirection] = useState("decrease");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const products = [
    { sku: "SKU-100", name: "Hair serum", onHand: 59 },
    { sku: "SKU-101", name: "Shampoo", onHand: 22 },
    { sku: "SKU-102", name: "Hair color", onHand: 8 },
  ];
  const selectedProduct = products.find((product) => product.sku === productSku);
  const adjustmentQuantity = Number(quantity);
  const projectedBalance = selectedProduct
    ? selectedProduct.onHand + (direction === "increase" ? adjustmentQuantity : -adjustmentQuantity)
    : 0;
  const insufficientStock = direction === "decrease" && adjustmentQuantity > selectedProduct?.onHand;
  const history = [
    ["ADJ-104","21 Nov 2026","Hair color","-2","Damaged","Ayesha Khan"],
    ["ADJ-103","20 Nov 2026","Shampoo","+5","Cycle count","Rafiq Ahmad"],
    ["ADJ-102","18 Nov 2026","Hair serum","-1","Spoiled","Ayesha Khan"],
  ];

  function submit(event) {
    event.preventDefault();
    if (insufficientStock) {
      setNotice("Insufficient stock. The available balance cannot become negative.");
      return;
    }
    setNotice("Preview only. No stock movement was posted.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Post an auditable increase or decrease. Posted movements are never overwritten.</p></div></div>
      <section className="content-grid correction-grid">
        <section className="panel form-panel correction-form-panel">
          <div className="panel-heading"><span className="panel-kicker">NEW STOCK MOVEMENT</span><h2>Post stock correction</h2><p>Stock balance changes only after a valid transaction is committed.</p></div>
          <form onSubmit={submit}>
            <div className="form-grid">
              <label className="form-field"><span>Product <b>*</b></span><select value={productSku} onChange={(event) => setProductSku(event.target.value)} required>{products.map((product) => <option key={product.sku} value={product.sku}>{product.name} · {product.sku}</option>)}</select></label>
              <label className="form-field"><span>Adjustment type <b>*</b></span><select value={direction} onChange={(event) => setDirection(event.target.value)}><option value="increase">Increase</option><option value="decrease">Decrease</option></select></label>
              <label className="form-field"><span>Quantity <b>*</b></span><input type="number" min="1" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} placeholder="Whole units only" required /></label>
              <label className="form-field"><span>Effective date <b>*</b></span><input type="date" defaultValue="2026-11-21" required /></label>
              <label className="form-field correction-reason"><span>Reason <b>*</b></span><textarea value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Explain the stock count or loss" required /></label>
            </div>
            <div className={`stock-preview ${insufficientStock ? "stock-preview-error" : ""}`}>
              <span>Current on hand <strong>{selectedProduct?.onHand ?? "—"}</strong></span>
              <span>New balance <strong>{quantity ? projectedBalance : "—"}</strong></span>
              {insufficientStock && <span className="stock-error"><AlertCircle size={14} /> Insufficient stock</span>}
            </div>
            <div className="form-footer"><span>Preview data only · no inventory write is connected</span><div><button className="button button-primary" type="submit"><Check size={16} /> Confirm correction</button></div></div>
          </form>
        </section>
        <aside className="panel correction-guidance"><span className="panel-kicker">LEDGER SAFEGUARDS</span><h2>Review before posting</h2><ul><li>Quantity must be a positive whole number.</li><li>Decreases cannot exceed on-hand stock for any role.</li><li>Every posted correction keeps its original reference, reason, date and actor.</li><li>Low-stock alerts recalculate against the product minimum.</li></ul></aside>
      </section>
      <section className="panel records-panel correction-history">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">AUDIT HISTORY</span><h2>Recent stock corrections</h2></div></div>
        <div className="table-wrap"><table><thead><tr>{["Adjustment ID","Date","Product","Change","Reason","Recorded by"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>{history.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody></table></div>
      </section>
      {notice && <div className={`toast ${notice.startsWith("Insufficient") ? "toast-error" : ""}`} role="status"><Check size={17} />{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}

export default StockCorrections;
