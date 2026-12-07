import DetailTable from "../../components/DetailTable.jsx";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { formatPrice, useInventoryPage } from "./inventoryApi";
import SettingsPagination from "../../components/SettingsPagination.jsx";
import { useInventorySave } from "./inventoryApi";
import { confirmAction } from "../../components/feedback.js";





export default function ServiceCatalogPage() {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [requestedPage, setPage] = useState(1);

  const result = useInventoryPage("/services", query, requestedPage, {
    ...(categoryFilter === "__pending__" ? { category_pending: 1 } : categoryFilter ? { category: categoryFilter } : {}),
    ...(statusFilter !== "All" && { active: statusFilter === "Active" ? 1 : 0 }),
  });
  const rows = result.data?.data ?? [];
  const offset = (result.data?.from ?? 1) - 1;
  const { save, pending } = useInventorySave();

  function updateSearch(value) {
    setQuery(value);
    setPage(1);
  }

  async function toggleService(service, event) {
    event.currentTarget.closest("[popover]")?.hidePopover();
    if (pending) return;
    if (service.active && !await confirmAction({
      title: "Deactivate service?", message: service.name, confirmLabel: "Deactivate",
    })) return;
    await save("post", `/services/${service.id}/${service.active ? "deactivate" : "activate"}`, null,
      service.active ? "Service deactivated." : "Service activated.", result.refresh);
  }

  return (
    <div className="fd-dashboard fd-workflow-page">
      <FrontDeskHeader variant="inventory" title="Service Catalog">
        <Link className="fd-control" to="/services-and-inventory/create-service">
          <SalonIcon name="scissors" />Add service
        </Link>
        <Link className="fd-control" to="/services-and-inventory/product-form">
          <SalonIcon name="box" />Add inventory
        </Link>
      </FrontDeskHeader>

      <section className="fd-card fd-page-panel fd-register-panel" aria-labelledby="service-catalog-title">
        <header className="fd-card-heading fd-table-section-heading">
          <h2 className="fd-table-heading" id="service-catalog-title">Service catalog</h2>
        </header>
        <DetailTable title="Service catalog" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <div className="fd-register-toolbar fd-table-toolbar">
            <label className="fd-control fd-select" htmlFor="service-category-filter">
              <span>Category: {categoryFilter === "__pending__" ? "Pending category" : categoryFilter || "All"}</span>
              <SalonIcon name="down" />
              <select id="service-category-filter" name="categoryFilter" value={categoryFilter}
                onChange={(event) => { setCategoryFilter(event.target.value); setPage(1); }}>
                <option value="">All</option>
                <option value="__pending__">Pending category</option>
                {(result.data?.categories ?? (categoryFilter && categoryFilter !== "__pending__" ? [categoryFilter] : [])).map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>
            <label className="fd-control fd-select" htmlFor="service-status-filter">
              <span>Status: {statusFilter}</span>
              <SalonIcon name="down" />
              <select id="service-status-filter" name="statusFilter" value={statusFilter}
                onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}>
                <option value="All">All</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input id="service-search" name="serviceSearch" type="search" maxLength={120} aria-label="Search services"
                    placeholder="Search services..." value={query} onChange={(event) => updateSearch(event.target.value)} />
                </label>
                <div className="fd-table-filter-exports">{downloadControls}</div>
              </div>
            </div>
          )}>
          <thead>
            <tr>
              <th scope="col">No.</th>
              <th scope="col">Service name</th>
              <th scope="col">Category</th>
              <th scope="col">Price</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((service, index) => {
              const actionId = `service-actions-${service.id}`;
              return (
                <tr key={service.id}>
                  <td>{offset + index + 1}</td>
                  <td>{service.name}</td>
                  <td>{service.category || "Pending category"}</td>
                  <td>{formatPrice(service.base_price, service.currency)}</td>
                  <td>
                    <span className={`fd-badge ${service.active ? "fd-green" : "fd-neutral"}`}>
                      {service.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <button className="appointment-row-action" type="button" aria-label={`Actions for ${service.name}`}
                      popovertarget={actionId} onClick={(event) => {
                        const bounds = event.currentTarget.getBoundingClientRect();
                        const menu = document.getElementById(actionId);
                        menu.style.setProperty("--action-right", `${window.innerWidth - bounds.right}px`);
                        const menuHeight = 2 * 34 + 12;
                        const top = bounds.bottom + 4 + menuHeight <= window.innerHeight
                          ? bounds.bottom + 4
                          : Math.max(4, bounds.top - menuHeight - 4);
                        menu.style.setProperty("--action-top", `${top}px`);
                      }}>•••</button>
                    <div className="appointment-row-actions" id={actionId} popover="auto">
                      <Link to={`/services-and-inventory/create-service?serviceId=${service.id}`}><SalonIcon name="edit" size={16} />Update</Link>
                      <button type="button" onClick={(event) => toggleService(service, event)}>
                        <SalonIcon name={service.active ? "close" : "check"} size={16} />
                        {service.active ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {result.data && rows.length === 0 && (
              <tr><td colSpan={6} className="text-center">No services match your filters.</td></tr>
            )}
          </tbody>
        </DetailTable>
        <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} pagination={result.data} onPage={setPage} label="services" />
      </section>
    </div>
  );
}
