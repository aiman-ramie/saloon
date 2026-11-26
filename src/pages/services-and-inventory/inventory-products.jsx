import "../../styles/pages/services-and-inventory/inventory-products.css";
import React, { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

export const route = "/services-and-inventory/inventory-products";
export const category = "Services & Inventory";
export const title = "Inventory Products";

function InventoryProducts() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const summary = [["Products","124","Active inventory items"],["Low stock","6","At or below minimum"],["Out of stock","2","No available units"],["Retail sold","12","Selected period"]];
  const products = [
    { name: "Hair serum", sku: "SKU-100", category: "Hair care", unit: "Bottle", onHand: 45, minimum: 10, price: "PKR 950" },
    { name: "Shampoo", sku: "SKU-101", category: "Hair care", unit: "Bottle", onHand: 24, minimum: 5, price: "PKR 780" },
    { name: "Hair color", sku: "SKU-102", category: "Color", unit: "Tube", onHand: 8, minimum: 10, price: "PKR 1,800" },
    { name: "Keratin mask", sku: "SKU-103", category: "Treatment", unit: "Jar", onHand: 3, minimum: 5, price: "PKR 2,200" },
  ];
  const rows = useMemo(() => products.filter((product) => Object.values(product).join(" ").toLowerCase().includes(search.toLowerCase())), [products, search]);

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Track product identity, stock thresholds and actions that create auditable inventory movements.</p></div><div className="heading-actions"><Link className="button button-primary" to="/services-and-inventory/product-form"><Plus size={16} /> Add product</Link></div></div>
      <section className="stats-grid inventory-product-stats">{summary.map(([label, value, note], index) => <article className="stat-card" key={label}><div className={`stat-icon stat-icon-${index % 3}`} /><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div></article>)}</section>
      <section className="panel records-panel inventory-products-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">PRODUCT REGISTER</span><h2>Inventory products</h2><p>Minimum stock is stored per product; alert status refreshes from the stock ledger.</p></div><Link className="text-button" to="/services-and-inventory/inventory-overview-and-alerts">Inventory overview</Link></div>
        <div className="table-toolbar"><label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search product or SKU" /></label><span className="report-table-note">Demonstration catalog · values are not live inventory</span></div>
        <div className="table-wrap"><table><thead><tr>{["Product","SKU","Category","Unit","On hand","Minimum","Sell price","Alert","Actions"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>
          {rows.map((product) => {
            const isLow = product.onHand <= product.minimum;
            const isOut = product.onHand === 0;
            return <tr key={product.sku}>
              <td><strong>{product.name}</strong></td><td>{product.sku}</td><td>{product.category}</td><td>{product.unit}</td><td>{product.onHand}</td><td>{product.minimum}</td><td>{product.price}</td>
              <td><span className={`status-pill ${isOut ? "status-danger" : isLow ? "status-warning" : "status-good"}`}><span />{isOut ? "Out of stock" : isLow ? "Low stock" : "In stock"}</span></td>
              <td><details className="product-actions-menu"><summary>Actions</summary><div className="product-actions-list">
                <button type="button" onClick={() => navigate("/services-and-inventory/product-detail", { state: { product } })}>Edit</button>
                <button type="button" onClick={() => navigate("/services-and-inventory/stock-corrections", { state: { product } })}>Adjust Stock</button>
                <button type="button" onClick={() => navigate("/services-and-inventory/receive-stock-form", { state: { product } })}>Receive Stock</button>
              </div></details></td>
            </tr>;
          })}
          {rows.length === 0 && <tr><td className="empty-state" colSpan="9">No products match your search.</td></tr>}
        </tbody></table></div>
        <div className="table-footer"><span>SKU is unique per salon. Historical receipt and sale price snapshots remain unchanged.</span></div>
      </section>
    </>
  );
}

export default InventoryProducts;
