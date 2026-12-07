import DetailTable from "../../components/DetailTable.jsx";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { movementRow, useInventoryPage } from "./inventoryApi";
import SettingsPagination from "../../components/SettingsPagination.jsx";
import { useInventoryData } from "./inventoryApi";




export default function StockHistoryPage() {
  const options = useInventoryData("/services/create");
  const products = options.data?.inventory_options ?? [];
  const [query, setQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [movementFilter, setMovementFilter] = useState("");
  const [productFilter, setProductFilter] = useState("All products");
  const [requestedPage, setPage] = useState(1);
  const result = useInventoryPage("/stock-history", query, requestedPage, {
    ...(dateFilter && { from: dateFilter, to: dateFilter }),
    ...(movementFilter && { kind: movementFilter }),
    ...(productFilter !== "All products" && { product_id: productFilter }),
  });
  const rows = (result.data?.data ?? []).map(movementRow);
  const offset = (result.data?.from ?? 1) - 1;

  return (
    <div className="fd-dashboard fd-workflow-page">
      <FrontDeskHeader variant="inventory" title="Stock History">
        <Link className="fd-control" to="/services-and-inventory/stock-corrections">
          <SalonIcon name="settings" />Stock corrections
        </Link>
        <Link className="fd-control fd-primary" to="/services-and-inventory/inventory-products">
          <SalonIcon name="plus" />Choose inventory to receive
        </Link>
      </FrontDeskHeader>

      <section className="fd-card fd-page-panel fd-register-panel" aria-labelledby="stock-history-title">
        <header className="fd-card-heading">
          <h2 id="stock-history-title">Inventory movement history</h2>
        </header>
        <DetailTable title="Inventory movement history" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <div className="fd-register-toolbar si-history-toolbar fd-table-toolbar">
            <label className="fd-control fd-select" htmlFor="stock-date-filter">
              <span>Date: {dateFilter}</span><SalonIcon name="down" />
              <input className="fd-input" id="stock-date-filter" type="date" aria-label="Filter by date" value={dateFilter}
                onChange={(event) => { setDateFilter(event.target.value); setPage(1); }} />
            </label>
            <label className="fd-control fd-select" htmlFor="history-movement-filter">
              <span>Movement: {movementFilter}</span><SalonIcon name="down" />
              <select id="history-movement-filter" name="movementFilter" value={movementFilter}
                onChange={(event) => resetPage(setMovementFilter, event.target.value)}>
                <option value="">All movements</option>
                <option value="receipt">Receipt</option>
                <option value="checkout">Sale</option>
                <option value="correction">Correction</option>
                <option value="add_quantity">Add quantity</option>
              </select>
            </label>
            <label className="fd-control fd-select" htmlFor="history-product-filter">
              <span>Inventory: {productFilter === "All products" ? "All" : products.find((product) => product.id === Number(productFilter))?.name}</span>
              <SalonIcon name="down" />
              <select id="history-product-filter" name="productFilter" value={productFilter}
                onChange={(event) => resetPage(setProductFilter, event.target.value)}>
                <option value="All products">All inventory</option>
                {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
              </select>
            </label>
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input id="history-search" name="historySearch" type="search" maxLength={120} aria-label="Search stock history"
                    placeholder="Search inventory..." value={query}
                    onChange={(event) => resetPage(setQuery, event.target.value)} />
                </label>
                <div className="fd-table-filter-exports">{downloadControls}</div>
              </div>
            </div>
          )}>
          <thead>
            <tr>
              <th scope="col">No.</th>
              <th scope="col">Inventory</th>
              <th scope="col">Movement</th>
              <th scope="col">Change</th>
              <th scope="col">Total</th>
              <th scope="col" className="text-center">Date &amp; time</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((movement, index) => {

              return (
                <tr key={movement.id}>
                  <td>{offset + index + 1}</td>
                  <td>
                    <Link className="fd-table-link" to={`/services-and-inventory/product-detail/${movement.productId}`}>
                      {movement.productName}
                    </Link>
                  </td>
                  <td><span className={`fd-badge ${movement.type === "Receipt" ? "fd-green" : movement.type === "Correction" ? "fd-amber" : "fd-blue"}`}>{movement.type}</span></td>
                  <td className={movement.change < 0 ? "si-negative" : "si-positive"}>
                    {movement.change > 0 ? "+" : ""}{movement.change}
                  </td>
                  <td>{movement.balance}</td>
                  <td className="text-center">{movement.date}</td>
                </tr>
              );
            })}
            {result.data && rows.length === 0 && (
              <tr><td colSpan={6} className="text-center">No stock movements match your filters.</td></tr>
            )}
          </tbody>
        </DetailTable>
        <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} pagination={result.data} onPage={setPage} label="movements" />
      </section>
    </div>
  );
}
