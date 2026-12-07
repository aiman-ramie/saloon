import { useTableFilters } from "../../components/useTableFilters";
import DetailTable from "../../components/DetailTable.jsx";
import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { formatPrice, movementRow, productRow, useInventoryPage } from "./inventoryApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import SettingsPagination from "../../components/SettingsPagination.jsx";
import { useInventoryData } from "./inventoryApi";


export default function ProductDetailPage() {
  const { productId } = useParams();
  const [query, setQuery] = useState("");
  const [requestedPage, setPage] = useState(1);
  const details = useInventoryData(`/products/${productId}`);
  const [filters, changeFilter] = useTableFilters(setPage);
  const result = useInventoryPage(`/products/${productId}/stock-history`, query, requestedPage, filters);
  const recent = useInventoryData(`/products/${productId}/stock-history`, { per_page: 6 });
  if (!details.data) return <SettingsLoad result={details} />;

  const product = productRow(details.data);
  const rows = (result.data?.data ?? []).map(movementRow);
  const stockLevels = (recent.data?.data ?? []).map(movementRow).reverse();
  const scale = Math.max(1, ...stockLevels.map((movement) => movement.balance));

  return (
    <div className="fd-dashboard fd-workflow-page">
      <FrontDeskHeader variant="inventory" title="Inventory Item Details">
        <Link className="fd-control" to={`/services-and-inventory/product-form?productId=${product.id}`}>
          <SalonIcon name="edit" />Update inventory item
        </Link>
        <Link className="fd-control fd-primary" to={`/services-and-inventory/receive-stock-form?productId=${product.id}`}>
          <SalonIcon name="plus" />Receive stock
        </Link>
      </FrontDeskHeader>
      <div className="fd-breadcrumb">
        <Link to="/services-and-inventory/inventory-products">Inventory</Link><span>/</span><span>{product.name}</span>
      </div>

      <section className="fd-card fd-page-panel si-product-summary" aria-labelledby="product-name">
        <div className="si-product-heading">
          <div>
            <span className="si-eyebrow">{product.sku}</span>
            <h2 className="fd-customer-name" id="product-name">{product.name}</h2>
            <span className={`fd-badge ${product.quantity === 0 ? "fd-red" : product.quantity <= product.minStock ? "fd-amber" : "fd-green"}`}>
              {product.quantity === 0 ? "Out of stock" : product.quantity <= product.minStock ? "Low stock" : "In stock"}
            </span>
          </div>
          <Link className="fd-back-link" to="/services-and-inventory/inventory-products">
            <SalonIcon name="back" />Back to inventory
          </Link>
        </div>
        <div className="si-product-stats">
          <article><span>On hand</span><strong>{product.quantity} <small>{product.unit}</small></strong></article>
          <article><span>Minimum stock</span><strong>{product.minStock}</strong></article>
          <article><span>Average purchase cost</span><strong>{formatPrice(product.purchaseCost, product.currency)}</strong></article>
          <article><span>Sale price</span><strong>{formatPrice(product.salePrice, product.currency)}</strong></article>
        </div>
      </section>

      <div className="si-detail-grid">
        <section className="fd-card fd-page-panel si-movement-card" aria-labelledby="product-stock-chart-title">
          <header className="fd-card-heading"><h2 id="product-stock-chart-title">Stock balance</h2></header>
          <p className="si-chart-subtitle">Balance after recent stock movements</p>
          <SettingsLoad result={recent} />
          {recent.data && !stockLevels.length && <p>No stock movements yet.</p>}
          {stockLevels.length > 0 && <div className="si-chart si-detail-chart" role="img" aria-label={`${product.name} stock level chart`}>
            <div className="si-chart-y-axis">{[1, .75, .5, .25, 0].map((ratio) => <span key={ratio}>{Number((scale * ratio).toFixed(2))}</span>)}</div>
            <div className="si-chart-bars">
              {stockLevels.map((movement) => (
                <div className="si-chart-column" key={movement.id}>
                  <span className="si-detail-bar" style={{ height: `${movement.balance / scale * 100}%` }} title={`${movement.balance} units`} />
                  <span>{movement.reference}</span>
                </div>
              ))}
            </div>
          </div>}
        </section>

        <section className="fd-card fd-page-panel fd-register-panel" aria-labelledby="product-movements-title">
        <header className="fd-card-heading fd-table-section-heading">
          <h2 className="fd-table-heading" id="product-movements-title">Movement history</h2>
        </header>
        <DetailTable title="Movement history" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <div className="fd-register-toolbar fd-table-toolbar">
              <div className="fd-detail-filters">
                <select className="fd-control fd-detail-filter" aria-label="All movements" value={filters.kind ?? ""} onChange={(event) => changeFilter("kind", event.target.value)}>
                  <option value="">All movements</option>
                  <option value="receipt">Receipt</option>
                  <option value="checkout">Sale</option>
                  <option value="correction">Correction</option>
                  <option value="add_quantity">Add quantity</option>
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
                  <input id="product-movement-search" name="productMovementSearch" type="search" maxLength={120} aria-label="Search inventory movements"
                    placeholder="Search movements..." value={query} onChange={(event) => {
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
                  <th scope="col">Date</th>
                  <th scope="col">Movement</th>
                  <th scope="col">Change</th>
                  <th scope="col">Balance</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((movement) => (
                  <tr key={movement.id}>
                    <td>{movement.date}</td>
                    <td>{movement.type}</td>
                    <td className={movement.change < 0 ? "si-negative" : "si-positive"}>
                      {movement.change > 0 ? "+" : ""}{movement.change}
                    </td>
                    <td>{movement.balance}</td>
                  </tr>
                ))}
                {result.data && rows.length === 0 && <tr><td colSpan={4} className="text-center">No movements match your search.</td></tr>}
              </tbody>
        </DetailTable>
          <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} pagination={result.data} onPage={setPage} label="movements" />
        </section>
      </div>
    </div>
  );
}
