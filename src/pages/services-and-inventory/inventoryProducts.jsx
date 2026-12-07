import DetailTable from "../../components/DetailTable.jsx";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { formatPrice, productRow, useInventoryPage, useStockSave } from "./inventoryApi";
import SettingsPagination from "../../components/SettingsPagination.jsx";
import { askStockQuantity } from "../../components/feedback.js";




function getStockStatus(product) {
  if (product.quantity === 0) return "Out of stock";
  if (product.quantity <= product.minStock) return "Low stock";
  return "In stock";
}

function getStockClass(status) {
  if (status === "Out of stock") return "fd-red";
  if (status === "Low stock") return "fd-amber";
  return "fd-green";
}


export default function InventoryProductsPage() {
  const [query, setQuery] = useState("");
  const [stockFilter, setStockFilter] = useState("All stock");
  const [requestedPage, setPage] = useState(1);

  const stockStatus = { "In stock": "in_stock", "Low stock": "low", "Out of stock": "out" }[stockFilter];
  const result = useInventoryPage("/products", query, requestedPage, stockStatus ? { stock_status: stockStatus } : {});
  const rows = (result.data?.data ?? []).map(productRow);
  const offset = (result.data?.from ?? 1) - 1;
  const { saveStock, pending } = useStockSave();

  async function addQuantity(product, event) {
    event.currentTarget.closest("[popover]")?.hidePopover();
    if (pending) return;
    const quantity = await askStockQuantity(product.name);
    if (quantity !== null) {
      await saveStock(`/products/${product.id}/add-quantity`, { quantity }, "Stock quantity added.", result.refresh);
    }
  }

  function updateSearch(value) {
    setQuery(value);
    setPage(1);
  }

  return (
    <div className="fd-dashboard fd-workflow-page">
      <FrontDeskHeader variant="inventory" title="Inventory">
        <Link className="fd-control" to="/services-and-inventory/create-service">
          <SalonIcon name="scissors" />Add service
        </Link>
        <Link className="fd-control" to="/services-and-inventory/product-form">
          <SalonIcon name="box" />Add inventory
        </Link>
      </FrontDeskHeader>

      <section className="fd-card fd-page-panel fd-register-panel" aria-labelledby="inventory-products-title">
        <header className="fd-card-heading fd-table-section-heading">
          <h2 className="fd-table-heading" id="inventory-products-title">Inventory items</h2>
        </header>
        <DetailTable title="Inventory items" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <div className="fd-register-toolbar fd-table-toolbar">
            <label className="fd-control fd-select" htmlFor="inventory-stock-filter">
              <span>Stock status: {stockFilter}</span>
              <SalonIcon name="down" />
              <select id="inventory-stock-filter" name="stockStatus" value={stockFilter}
                onChange={(event) => { setStockFilter(event.target.value); setPage(1); }}>
                <option value="All stock">All stock</option>
                <option value="In stock">In stock</option>
                <option value="Low stock">Low stock</option>
                <option value="Out of stock">Out of stock</option>
              </select>
            </label>
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input id="product-search" name="productSearch" type="search" maxLength={120} aria-label="Search inventory"
                    placeholder="Search inventory..." value={query} onChange={(event) => updateSearch(event.target.value)} />
                </label>
                <div className="fd-table-filter-exports">{downloadControls}</div>
              </div>
            </div>
          )}>
          <thead>
            <tr>
              <th scope="col">No.</th>
              <th scope="col">Inventory name</th>
              <th scope="col">Quantity</th>
              <th scope="col">Min. stock</th>
              <th scope="col">Sale price</th>
              <th scope="col">Stock status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((product, index) => {
              const status = getStockStatus(product);
              const actionId = `product-actions-${product.id}`;
              return (
                <tr key={product.id}>
                  <td>{offset + index + 1}</td>
                  <td>{product.name}</td>
                  <td>{product.quantity} {product.unit}</td>
                  <td>{product.minStock}</td>
                  <td>{formatPrice(product.salePrice, product.currency)}</td>
                  <td><span className={`fd-badge ${getStockClass(status)}`}>{status}</span></td>
                  <td>
                    <button className="appointment-row-action" type="button" aria-label={`Actions for ${product.name}`}
                      popovertarget={actionId} onClick={(event) => {
                        const bounds = event.currentTarget.getBoundingClientRect();
                        const menu = document.getElementById(actionId);
                        menu.style.setProperty("--action-right", `${window.innerWidth - bounds.right}px`);
                        const menuHeight = 4 * 34 + 12;
                        const top = bounds.bottom + 4 + menuHeight <= window.innerHeight
                          ? bounds.bottom + 4
                          : Math.max(4, bounds.top - menuHeight - 4);
                        menu.style.setProperty("--action-top", `${top}px`);
                      }}>•••</button>
                    <div className="appointment-row-actions" id={actionId} popover="auto">
                      <Link to={`/services-and-inventory/product-detail/${product.id}`}>
                        <SalonIcon name="eye" size={16} />View details
                      </Link>
                      <Link to={`/services-and-inventory/product-form?productId=${product.id}`}>
                        <SalonIcon name="edit" size={16} />Update inventory item
                      </Link>
                      <button type="button" disabled={pending} onClick={(event) => addQuantity(product, event)}>
                        <SalonIcon name="plus" size={16} />Add quantity
                      </button>
                      <Link to={`/services-and-inventory/receive-stock-form?productId=${product.id}`}>
                        <SalonIcon name="box" size={16} />Receive stock
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
            {result.data && rows.length === 0 && (
              <tr><td colSpan={7} className="text-center">No inventory items match your filters.</td></tr>
            )}
          </tbody>
        </DetailTable>
        <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} pagination={result.data} onPage={setPage} label="inventory items" />
      </section>
    </div>
  );
}
