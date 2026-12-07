import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import { useInventoryData, useInventorySave } from "./inventoryApi";


export default function ProductFormPage() {
  const [searchParams] = useSearchParams();
  const productId = Number(searchParams.get("productId"));
  const result = useInventoryData(productId ? `/products/${productId}` : "/services/create");
  if (!result.data) return <SettingsLoad result={result} />;
  return <ProductForm key={productId} editingProduct={productId ? result.data : null} currency={result.data.currency} />;
}

function ProductForm({ editingProduct, currency }) {
  const navigate = useNavigate();
  const { save, pending } = useInventorySave();
  const [openingStock, setOpeningStock] = useState("");

  function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (!openingStock) {
      delete fields.opening_stock;
      delete fields.opening_purchase_cost;
    }
    void save(editingProduct ? "patch" : "post", editingProduct ? `/products/${editingProduct.id}` : "/products", fields,
      editingProduct ? "Inventory item updated." : "Inventory item created.", () => navigate("/services-and-inventory/inventory-products", { replace: true }));
  }

  return (
    <div className="fd-dashboard fd-workflow-page">
      <FrontDeskHeader title={editingProduct ? "Update inventory item" : "Add inventory"} />
      <Link className="fd-back-link" to="/services-and-inventory/inventory-products">
        <SalonIcon name="back" />Back to inventory
      </Link>
      <form className="fd-card fd-page-panel fd-form-panel" onSubmit={submit}>
        <h2 className="fd-section-title">Inventory item details</h2>
        <div className="fd-form-grid">
          <div className="fd-field floating-field floating-field">
            <label htmlFor="product-name">Inventory name <span className="fd-required">*</span></label>
            <input className="fd-input" id="product-name" name="name" type="text" required
              defaultValue={editingProduct?.name} placeholder=" " />
          </div>
          <div className="fd-field floating-field floating-field">
            <label htmlFor="product-unit">Unit <span className="fd-required">*</span></label>
            <input className="fd-input" id="product-unit" name="unit" type="text" required
              defaultValue={editingProduct?.unit} readOnly={editingProduct?.unit_locked} placeholder=" " />
          </div>
          <div className="fd-field floating-field floating-field">
            <label htmlFor="product-min-stock">Minimum stock <span className="fd-required">*</span></label>
            <input className="fd-input" id="product-min-stock" name="minimum_stock_level" type="number" min="0" step="1" required
              defaultValue={editingProduct?.minimum_stock_level} placeholder=" " />
          </div>
          <div className="fd-field floating-field floating-field">
            <label htmlFor="product-sale-price">Sale price ({currency}) <span className="fd-required">*</span></label>
            <input className="fd-input" id="product-sale-price" name="sale_price" type="number" min="0" step="0.01" required
              defaultValue={editingProduct?.sale_price} placeholder=" " />
          </div>
          {editingProduct ? (
            <div className="fd-field floating-field floating-field">
              <label htmlFor="product-current-quantity">Current quantity</label>
              <input className="fd-input" id="product-current-quantity" type="text" placeholder=" "
                value={`${Number(editingProduct.on_hand_quantity)} ${editingProduct.unit}`} readOnly />
              <Link className="fd-table-link" to={`/services-and-inventory/receive-stock-form?productId=${editingProduct.id}`}>Receive stock</Link>
            </div>
          ) : (
            <>
              <div className="fd-field floating-field floating-field">
                <label htmlFor="product-opening-stock">Opening stock</label>
                <input className="fd-input" id="product-opening-stock" name="opening_stock" type="number"
                  min="0.001" max="99999.999" step="0.001" placeholder=" " value={openingStock}
                  onChange={(event) => setOpeningStock(event.target.value)} />
              </div>
              {openingStock && <div className="fd-field floating-field floating-field">
                <label htmlFor="product-opening-cost">Purchase cost per unit ({currency}) <span className="fd-required">*</span></label>
                <input className="fd-input" id="product-opening-cost" name="opening_purchase_cost" type="number"
                  min="0" max="999999.99" step="0.01" required placeholder=" " />
              </div>}
            </>
          )}
        </div>
        <div className="fd-form-actions">
          <button className="fd-control fd-primary" type="submit" disabled={pending}>{editingProduct ? "Save changes" : "Save inventory item"}</button>
        </div>
      </form>
    </div>
  );
}
