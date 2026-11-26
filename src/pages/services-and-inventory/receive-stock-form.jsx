import "../../styles/pages/services-and-inventory/receive-stock-form.css";
import React, { useState } from "react";
import { Check, X } from "lucide-react";
import { useLocation } from "react-router-dom";

export const route = "/services-and-inventory/receive-stock-form";
export const category = "Services & Inventory";
export const title = "Receive Stock Form";

function ReceiveStockForm() {
  const location = useLocation();
  const selectedProduct = location.state?.product;
  const [notice, setNotice] = useState("");

  function submit(event) {
    event.preventDefault();
    setNotice("Preview only. No receipt or stock movement was posted.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Record supplier stock received as a positive, auditable inventory movement.</p></div></div>
      <section className="panel form-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">INVENTORY RECEIPT</span><h2>Receive stock</h2><p>Receipt details preserve the cost used in moving weighted-average valuation.</p></div><span className="form-step"><span>1</span> Supplier details</span></div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <label className="form-field"><span>Product <b>*</b></span><select defaultValue={selectedProduct?.sku || ""} required><option value="" disabled>Select product</option><option value="SKU-100">Hair serum · SKU-100</option><option value="SKU-101">Shampoo · SKU-101</option><option value="SKU-102">Hair color · SKU-102</option><option value="SKU-103">Keratin mask · SKU-103</option></select></label>
            <label className="form-field"><span>Quantity received <b>*</b></span><input type="number" min="1" step="1" placeholder="Whole units" required /></label>
            <label className="form-field"><span>Supplier <b>*</b></span><input placeholder="Supplier name" required /></label>
            <label className="form-field"><span>Purchase cost per unit (PKR) <b>*</b></span><input type="number" min="0" step="1" placeholder="0" required /></label>
            <label className="form-field"><span>GRN / reference <b>*</b></span><input placeholder="Goods receipt or invoice reference" required /></label>
            <label className="form-field"><span>Receipt date <b>*</b></span><input type="date" required /></label>
          </div>
          <div className="form-footer"><span>Preview data only · saving is not connected to the stock ledger</span><div><button className="button button-quiet" type="reset">Clear form</button><button className="button button-primary" type="submit"><Check size={16} /> Record receipt</button></div></div>
        </form>
      </section>
      {notice && <div className="toast" role="status"><Check size={17} />{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}

export default ReceiveStockForm;
