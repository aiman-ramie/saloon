import DetailTable from "../../components/DetailTable.jsx";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { productRow, useInventoryData, useInventoryPage } from "./inventoryApi";
import SettingsPagination from "../../components/SettingsPagination.jsx";




export default function InventoryOverviewPage() {
  const [query, setQuery] = useState("");
  const [stockStatus, setStockStatus] = useState("");
  const [requestedPage, setPage] = useState(1);
  const result = useInventoryPage("/inventory/overview", query, requestedPage, stockStatus ? { stock_status: stockStatus } : {});
  const summary = useInventoryData("/inventory/overview", { per_page: 1 });
  const metrics = summary.data?.metrics;
  const pagination = result.data?.alert_page;
  const rows = (pagination?.data ?? []).map(productRow);

  return (
    <div className="fd-dashboard fd-workflow-page">
      <FrontDeskHeader variant="inventory" title="Inventory Overview">
        <Link className="fd-control" to="/services-and-inventory/stock-history">
          <SalonIcon name="calendarCheck" />Stock history
        </Link>
        <Link className="fd-control" to="/services-and-inventory/stock-corrections">
          <SalonIcon name="settings" />Stock corrections
        </Link>
      </FrontDeskHeader>

      <section className="fd-live-metrics si-overview-metrics" aria-label="Inventory summary">
        <article className="fd-card fd-live-metric">
          <SalonIcon name="box" />
          <div><span>Inventory items</span><strong>{metrics?.products ?? "—"}</strong></div>
        </article>
        <article className="fd-card fd-live-metric si-warning-metric">
          <SalonIcon name="bell" />
          <div><span>Low stock</span><strong>{metrics ? metrics.low_stock - metrics.out_of_stock : "—"}</strong></div>
        </article>
        <article className="fd-card fd-live-metric si-critical-metric">
          <SalonIcon name="close" />
          <div><span>Out of stock</span><strong>{metrics?.out_of_stock ?? "—"}</strong></div>
        </article>
      </section>

      <section className="fd-card fd-page-panel fd-register-panel si-overview-alerts" aria-labelledby="inventory-alerts-title">
        <header className="fd-card-heading fd-table-section-heading">
          <h2 className="fd-table-heading" id="inventory-alerts-title">Inventory alerts</h2>
        </header>
        <DetailTable title="Inventory alerts" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <div className="fd-register-toolbar fd-table-toolbar">
              <label className="fd-control fd-select" htmlFor="inventory-alert-status">
                <span>Status: {stockStatus === "low" ? "Low stock" : stockStatus === "out" ? "Out of stock" : "All alerts"}</span>
                <SalonIcon name="down" />
                <select id="inventory-alert-status" name="stockStatus" aria-label="Filter inventory alerts by stock status"
                  value={stockStatus} onChange={(event) => { setStockStatus(event.target.value); setPage(1); }}>
                  <option value="">All alerts</option>
                  <option value="low">Low stock</option>
                  <option value="out">Out of stock</option>
                </select>
              </label>
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input id="inventory-alert-search" name="inventoryAlertSearch" type="search" maxLength={120} aria-label="Search inventory alerts"
                    placeholder="Search inventory..." value={query} onChange={(event) => {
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
                  <th scope="col">Min. stock</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((product, index) => (
                  <tr key={product.id}>
                    <td>{(pagination.from ?? 1) + index}</td>
                    <td>{product.name}</td>
                    <td>{product.minStock}</td>
                    <td>
                      <span className={`fd-badge ${product.quantity === 0 ? "fd-red" : "fd-amber"}`}>
                        {product.quantity === 0 ? "Out of stock" : "Low stock"}
                      </span>
                    </td>
                    <td className="text-center"><Link className="fd-table-link d-inline-flex align-items-center gap-2" to={`/services-and-inventory/receive-stock-form?productId=${product.id}`}><SalonIcon name="box" size={16} />Receive</Link></td>
                  </tr>
                ))}
                {pagination && rows.length === 0 && <tr><td colSpan={5} className="text-center">No inventory alerts match your filters.</td></tr>}
              </tbody>
        </DetailTable>
          <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} pagination={pagination} onPage={setPage} label="alerts" />
        </section>
    </div>
  );
}
