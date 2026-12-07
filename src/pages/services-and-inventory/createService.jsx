import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import ServiceCategoryManager from "./ServiceCategoryManager.jsx";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import { useInventoryData, useInventorySave } from "./inventoryApi";


export default function CreateServicePage() {
  const [searchParams] = useSearchParams();
  const serviceId = Number(searchParams.get("serviceId"));
  const result = useInventoryData(serviceId ? `/services/${serviceId}` : "/services/create");
  if (!result.data) return <SettingsLoad result={result} />;
  return <ServiceForm key={serviceId} data={result.data} />;
}

function ServiceForm({ data }) {
  const navigate = useNavigate();
  const editingService = data.service;
  const { save, pending } = useInventorySave();
  const [category, setCategory] = useState(editingService?.category ?? "");
  const categories = [...new Set([...(data.categories ?? []), category].filter(Boolean))];

  function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    void save(editingService ? "patch" : "post", editingService ? `/services/${editingService.id}` : "/services",
      fields, editingService ? "Service updated." : "Service created.",
      () => navigate("/services-and-inventory/service-catalog", { replace: true }));
  }

  return (
    <div className="fd-dashboard fd-workflow-page">
      <FrontDeskHeader title={editingService ? "Update service" : "Create service"} />
      <div className="si-service-form-nav">
        <Link className="fd-back-link" to="/services-and-inventory/service-catalog">
          <SalonIcon name="back" />Back to service catalog
        </Link>
        <ServiceCategoryManager disabled={pending} onAdd={setCategory}
          onRename={(oldName, newName) => setCategory((current) => current === oldName ? newName : current)}
          onDelete={(name) => setCategory((current) => current === name ? "" : current)} />
      </div>
      <form className="fd-card fd-page-panel fd-form-panel" onSubmit={submit}>
        <h2 className="fd-section-title">Service details</h2>
        <div className="fd-form-grid">
          <div className="fd-field floating-field">
            <label htmlFor="service-name">Service name <span className="fd-required">*</span></label>
            <input className="fd-input" id="service-name" name="name" type="text" required
              defaultValue={editingService?.name} placeholder=" " />
          </div>
          <div className={`fd-field floating-field si-floating-select${category ? " is-filled" : ""}`}>
            <label htmlFor="service-category">{editingService && !editingService.category && !category ? "Pending category" : "Select category"}</label>
            <select className="fd-input" id="service-category" name="category" required value={category}
              onChange={(event) => setCategory(event.target.value)}>
                <option value="" disabled hidden />
              {categories.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="service-price">Price ({data.currency}) <span className="fd-required">*</span></label>
            <input className="fd-input" id="service-price" name="base_price" type="number" min="0" step="0.01" required
              defaultValue={editingService?.base_price} placeholder=" " />
          </div>
        </div>
        <div className="fd-form-actions">
          <button className="fd-control fd-primary" type="submit" disabled={pending}>{editingService ? "Save changes" : "Create service"}</button>
        </div>
      </form>
    </div>
  );
}
