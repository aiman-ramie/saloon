import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { useSettingsData, useSettingsSave } from "./settingsApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";

export default function ChairFormPage() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("chairId");
  const result = useSettingsData(id ? `/salon/chairs/${id}` : null);
  if (id && !result.data) return <SettingsLoad result={result} />;
  return <ChairForm key={id ?? "new"} id={id} initial={result.data} />;
}

function ChairForm({ id, initial }) {
  const navigate = useNavigate();
  const [name, setName] = useState(initial?.name ?? "");
  const { save, pending } = useSettingsSave();
  const [description, setDescription] = useState(initial?.description ?? "");

  function submit(event) {
    event.preventDefault();
    void save(id ? "patch" : "post", id ? `/salon/chairs/${id}` : "/salon/chairs", { name, description }, "Chair saved.", (record) => {
      if (!id) navigate(`/salon-settings/chair-form?chairId=${record.id}`, { replace: true });
    });
  }

  return (
    <div className="fd-dashboard fd-workflow-page settings-page">
      <FrontDeskHeader title={id ? "Edit chair" : "Add chair"}>
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>
      <Link className="fd-back-link" to="/salon-settings/chairs-management"><SalonIcon name="back" />Back to Chairs Management</Link>
      <form className="fd-card fd-page-panel fd-form-panel settings-form-panel" onSubmit={submit}>
        <h2 className="fd-section-title">Chair details</h2>
        <div className="fd-field floating-field">
          <label htmlFor="settings-chair-name">Chair name <span className="fd-required">*</span></label>
          <input className="fd-input" id="settings-chair-name" name="name" type="text" required value={name}
            onChange={(event) => setName(event.target.value)} placeholder=" " />
        </div>
        <div className="fd-field settings-description-field floating-field">
          <label htmlFor="settings-chair-description">Description</label>
          <textarea className="fd-input fd-textarea" id="settings-chair-description" name="description"
            value={description} onChange={(event) => setDescription(event.target.value)} placeholder=" " />
        </div>
        <div className="fd-form-actions">
          <Link className="fd-control" to="/salon-settings/chairs-management">Cancel</Link>
          <button className="fd-control fd-primary" type="submit" disabled={pending}>Save chair</button>
        </div>
      </form>
    </div>
  );
}
