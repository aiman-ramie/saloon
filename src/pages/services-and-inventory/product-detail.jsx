import "../../styles/pages/services-and-inventory/product-detail.css";
import React, { useState } from "react";
import { ArrowLeft, Check, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export const route = "/services-and-inventory/product-detail";
export const category = "Services & Inventory";
export const title = "Product Detail";

function ProductDetail() {
  const navigate = useNavigate();
  const location = useLocation();
  const [notice, setNotice] = useState("");
  const product = location.state?.product || {
    name: "Hair color",
    sku: "SKU-102",
    category: "Color",
    unit: "Tube",
    onHand: 8,
    minimum: 10,
    price: "1800",
    cost: "950",
  };
  const [minimum, setMinimum] = useState(String(product.minimum));

  function submit(event) {
    event.preventDefault();
    setNotice("Preview only. Product details were not saved.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><button className="back-link" type="button" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back to products</button></div><div className="heading-actions"><Link className="button button-outline" to="/services-and-inventory/receive-stock-form" state={{ product }}>Receive stock</Link><Link className="button button-primary" to="/services-and-inventory/stock-corrections" state={{ product }}>Adjust stock</Link></div></div>
      <section className="panel product-detail-panel">
        <div className="detail-banner"><div className="avatar avatar-large">{product.name.slice(0, 2).toUpperCase()}</div><div><span className="panel-kicker">{product.sku} · {product.category}</span><h2>{product.name}</h2><p>On hand: {product.onHand} {product.unit.toLowerCase()}s</p></div><span className={`status-pill ${product.onHand <= product.minimum ? "status-warning" : "status-good"}`}><span />{product.onHand <= product.minimum ? "Low stock" : "In stock"}</span></div>
        <form className="product-detail-form" onSubmit={submit}>
          <div className="panel-heading"><span className="panel-kicker">PRODUCT INFORMATION</span><h2>Catalog and stock threshold</h2><p>Current edits affect future transactions only; existing receipt and sale snapshots stay unchanged.</p></div>
          <div className="form-grid">
            <label className="form-field"><span>Product name <b>*</b></span><input defaultValue={product.name} required /></label>
            <label className="form-field"><span>SKU</span><input value={product.sku} readOnly aria-readonly="true" /></label>
            <label className="form-field"><span>Category <b>*</b></span><select defaultValue={product.category}><option>Hair care</option><option>Color</option><option>Treatment</option><option>Skin care</option></select></label>
            <label className="form-field"><span>Unit <b>*</b></span><input defaultValue={product.unit} required /></label>
            <label className="form-field"><span>Purchase cost (PKR) <b>*</b></span><input type="number" min="0" step="1" defaultValue={product.cost} required /></label>
            <label className="form-field"><span>Sale price (PKR) <b>*</b></span><input type="number" min="0" step="1" defaultValue={product.price} required /></label>
            <label className="form-field"><span>Minimum stock level <b>*</b></span><input type="number" min="0" step="1" value={minimum} onChange={(event) => setMinimum(event.target.value)} required /><small>Whole number greater than or equal to zero.</small></label>
            <label className="form-field"><span>Current on hand</span><input value={`${product.onHand} ${product.unit.toLowerCase()}s`} readOnly aria-readonly="true" /></label>
          </div>
          <div className="form-footer"><span>Alert is active when on hand is at or below minimum.</span><div><button className="button button-primary" type="submit"><Check size={16} /> Save product</button></div></div>
        </form>
        <div className="detail-history"><span className="panel-kicker">STOCK & SALES</span><h3>Recent movement references</h3><div className="history-row"><div className="history-date">21<small>NOV</small></div><div><strong>Stock correction · ADJ-104</strong><span>Decrease 2 units · Damaged</span></div><Link className="text-button" to="/services-and-inventory/stock-history">Open history</Link></div></div>
      </section>
      {notice && <div className="toast" role="status"><Check size={17} />{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}

export default ProductDetail;
