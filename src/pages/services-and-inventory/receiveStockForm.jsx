import React from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { useStockSave } from "./inventoryApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import { useInventoryData } from "./inventoryApi";


export default function ReceiveStockFormPage() {
  const [searchParams] = useSearchParams();
  const productId = searchParams.get("productId");
  const result = useInventoryData(productId ? `/products/${productId}` : null);
  if (!productId) return <Link to="/services-and-inventory/inventory-products">Choose an inventory item first</Link>;
  if (!result.data) return <SettingsLoad result={result} />;
  return <ReceiptForm key={productId} item={result.data} />;
}

function ReceiptForm({ item }) {
  const navigate = useNavigate();
  const { saveStock, pending } = useStockSave();

  function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    void saveStock(`/products/${item.id}/receive`, fields, "Stock received.",
      () => navigate("/services-and-inventory/inventory-products", { replace: true }));
  }

  return (
    <div className="fd-dashboard fd-workflow-page">
      <FrontDeskHeader title="Receive stock" />
      <Link className="fd-back-link" to="/services-and-inventory/inventory-products">
        <SalonIcon name="back" />Back to inventory
      </Link>
      <form className="fd-card fd-page-panel fd-form-panel" onSubmit={submit}>
        <h2 className="fd-section-title">Stock receipt details</h2>
        <div className="fd-form-grid">
          <div className="fd-field floating-field">
            <label htmlFor="receipt-product">Inventory name</label>
            <input className="fd-input" id="receipt-product" value={item.name} readOnly placeholder=" " />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="receipt-unit">Unit</label>
            <input className="fd-input" id="receipt-unit" value={item.unit} readOnly placeholder=" " />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="receipt-minimum-stock">Minimum stock <span className="fd-required">*</span></label>
            <input className="fd-input" id="receipt-minimum-stock" name="minimum_stock_level" type="number"
              min="0" max="99999" step="1" required defaultValue={item.minimum_stock_level} placeholder=" " />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="receipt-sale-price">Sale price ({item.currency})</label>
            <input className="fd-input" id="receipt-sale-price" value={item.sale_price} readOnly placeholder=" " />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="receipt-quantity">Quantity received <span className="fd-required">*</span></label>
            <input className="fd-input" id="receipt-quantity" name="quantity" type="number" min="0.001" step="0.001" required placeholder=" " />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="receipt-cost">Purchase cost per unit ({item.currency}) <span className="fd-required">*</span></label>
            <input className="fd-input" id="receipt-cost" name="purchase_cost" type="number" min="0" step="0.01" required
              defaultValue={item.weighted_avg_unit_cost == null ? "" : Number(item.weighted_avg_unit_cost).toFixed(2)} placeholder=" " />
          </div>
          <div className="fd-field">
            <label htmlFor="receipt-date">Receipt date <span className="fd-required">*</span></label>
            <input className="fd-input" id="receipt-date" name="receipt_date" type="date" required defaultValue={item.today} max={item.today} />
          </div>
        </div>
        <div className="fd-form-actions">
          <Link className="fd-control" to="/services-and-inventory/inventory-products">Cancel</Link>
          <button className="fd-control fd-primary" type="submit" disabled={pending}>Receive stock</button>
        </div>
      </form>
    </div>
  );
}
