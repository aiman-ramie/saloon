import { useTableFilters } from "../../components/useTableFilters";
import DetailTable from "../../components/DetailTable.jsx";
import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { movementRow, productRow, useInventoryPage, useStockSave } from "./inventoryApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import SettingsPagination from "../../components/SettingsPagination.jsx";
import { useInventoryData } from "./inventoryApi";

export default function StockCorrectionsPage() {
  const [params] = useSearchParams();
  const productId = params.get("productId") ?? "";
  return <StockCorrections key={productId} initialProductId={productId} />;
}

function StockCorrections({ initialProductId }) {
  const options = useInventoryData("/services/create");
  const products = (options.data?.inventory_options ?? []).map(productRow);
  const [productId, setProductId] = useState(initialProductId);
  const [direction, setDirection] = useState("decrease");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [query, setQuery] = useState("");
  const [requestedPage, setPage] = useState(1);
  const [filters, changeFilter] = useTableFilters(setPage);
  const result = useInventoryPage("/stock-corrections", query, requestedPage, filters);
  const selectedProduct = products.find((item) => String(item.id) === String(productId));
  const { saveStock, pending } = useStockSave();
  const previewQuantity = (selectedProduct?.quantity ?? 0) + (direction === "increase" ? 1 : -1) * Number(quantity);
  const offset = (result.data?.from ?? 1) - 1;
  const rows = (result.data?.data ?? []).map(movementRow);

  function submit(event) {
    event.preventDefault();
    if (!selectedProduct) return;
    void saveStock(`/products/${productId}/adjust`, { direction, quantity, reason }, "Stock correction recorded.", () => {
      options.refresh();
      setPage(1);
      result.refresh();
      setQuantity("");
      setReason("");
    });
  }

  return (
    <div className="fd-dashboard fd-workflow-page">
      <FrontDeskHeader variant="inventory" title="Stock Corrections">
        <Link className="fd-control" to="/services-and-inventory/create-service">
          <SalonIcon name="scissors" />Add service
        </Link>
        <Link className="fd-control" to="/services-and-inventory/product-form">
          <SalonIcon name="box" />Add inventory
        </Link>
      </FrontDeskHeader>
      <div className="si-corrections-layout">
        <form className="fd-card fd-page-panel fd-form-panel si-correction-form" onSubmit={submit}>
          <h2 className="si-correction-title">Correction form</h2>
          <SettingsLoad result={options} />
          <div className="fd-form-stack">
            <div className="fd-field floating-field si-floating-select">
              <label htmlFor="corrections-product">Inventory item</label>
              <select className="fd-input" id="corrections-product" name="productId" required value={productId}
                onChange={(event) => setProductId(event.target.value)}>
                <option value="" hidden></option>
                {options.data && productId && !selectedProduct && <option value={productId} disabled>Inventory item unavailable</option>}
                {products.map((product) => <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>)}
              </select>
            </div>
            <div className="fd-field">
              <label>Direction</label>
              <div className="si-direction-toggle" role="group" aria-label="Stock correction direction">
                <button className={direction === "increase" ? "is-selected" : ""} type="button"
                  aria-pressed={direction === "increase"} onClick={() => setDirection("increase")}>Increase</button>
                <button className={direction === "decrease" ? "is-selected" : ""} type="button"
                  aria-pressed={direction === "decrease"} onClick={() => setDirection("decrease")}>Decrease</button>
              </div>
            </div>
            <div className="fd-field floating-field">
              <label htmlFor="corrections-quantity">Quantity</label>
              <input className="fd-input" id="corrections-quantity" name="quantity" type="number" min="0.001"
                max={direction === "decrease" ? selectedProduct?.quantity : undefined} step="0.001" required
                value={quantity} onChange={(event) => setQuantity(event.target.value)} placeholder=" " />
            </div>
            <div className="fd-field floating-field">
              <label htmlFor="corrections-reason">Reason</label>
              <textarea className="fd-input fd-textarea" id="corrections-reason" name="reason" required maxLength={500}
                value={reason} onChange={(event) => setReason(event.target.value)} placeholder=" " />
            </div>
            <section className="si-correction-preview" aria-label="Live balance preview">
              <h3>Live balance preview</h3>
              <div className="si-correction-preview-values">
                <div className="fd-card si-stock-metric"><span>Current stock</span><strong>{selectedProduct?.quantity ?? 0}</strong></div>
                <SalonIcon name="arrow" />
                <div className="fd-card si-stock-metric"><span>New stock</span><strong>{previewQuantity}</strong></div>
              </div>
            </section>
          </div>
          <div className="fd-form-actions si-correction-actions">
            <Link className="fd-control" to="/services-and-inventory/inventory-products">Cancel</Link>
            <button className="fd-control fd-primary" type="submit" disabled={pending || !selectedProduct}>Confirm correction</button>
          </div>
        </form>

        <section className="fd-card fd-page-panel fd-register-panel si-correction-history" aria-labelledby="recent-corrections-title">
        <header className="fd-card-heading fd-table-section-heading">
          <h2 className="fd-table-heading" id="recent-corrections-title">Recent correction history</h2>
        </header>
        <DetailTable title="Recent corrections" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <div className="fd-register-toolbar fd-table-toolbar">
              <div className="fd-detail-filters">
                <select className="fd-control fd-detail-filter" aria-label="All inventory" value={filters.product_id ?? ""} onChange={(event) => changeFilter("product_id", event.target.value)}>
                  <option value="">All inventory</option>
                  {products.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
                <label className="fd-control fd-detail-filter">
                  <span>From</span>
                  <input type="date" value={filters.from ?? ""} onChange={(event) => changeFilter("from", event.target.value)} />
                </label>
                <label className="fd-control fd-detail-filter">
                  <span>To</span>
                  <input type="date" value={filters.to ?? ""} onChange={(event) => changeFilter("to", event.target.value)} />
                </label>
              </div>
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input id="correction-search" name="correctionSearch" type="search" maxLength={120} aria-label="Search stock corrections"
                    placeholder="Search corrections..." value={query} onChange={(event) => {
                      setQuery(event.target.value);
                      setPage(1);
                    }} />
                </label>
                <div className="fd-table-filter-exports">{downloadControls}</div>
              </div>
            </div>
          )}>
              <thead>
                <tr>
                  <th scope="col">No.</th>
                  <th scope="col">Inventory</th>
                  <th scope="col">Change</th>
                  <th scope="col">Reason</th>
                  <th scope="col">Date</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((correction, index) => {
                  return (
                    <tr key={correction.id}>
                      <td>{offset + index + 1}</td>
                      <td>{correction.productName}</td>
                      <td className={correction.change < 0 ? "si-negative" : "si-positive"}>
                        {correction.change > 0 ? "+" : ""}{correction.change}
                      </td>
                      <td>{correction.reason}</td>
                      <td>{correction.date}</td>
                    </tr>
                  );
                })}
                {result.data && rows.length === 0 && <tr><td colSpan={5} className="text-center">No corrections match your search.</td></tr>}
              </tbody>
        </DetailTable>
          <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} pagination={result.data} onPage={setPage} label="corrections" />
        </section>
      </div>
    </div>
  );
}
