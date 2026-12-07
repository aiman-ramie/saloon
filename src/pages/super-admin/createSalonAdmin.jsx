import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { DEFAULT_SALON_THEME } from "../../layout/salonThemes.js";

export default function CreateSalonAdminPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const draft = location.state || {};
  const [ownerName, setOwnerName] = useState(draft.ownerName || "");
  const [ownerPhone, setOwnerPhone] = useState(draft.ownerPhone || "");
  const [ownerEmail, setOwnerEmail] = useState(draft.ownerEmail || "");

  function continueToSalonSetup(event) {
    event.preventDefault();
    navigate("/super-admin/create-salon", {
      state: {
        salonName: draft.salonName || "",
        currency: draft.currency || "PKR",
        brandTheme: draft.brandTheme || DEFAULT_SALON_THEME,
        brandPalette: draft.brandPalette || null,
        packageName: draft.packageName || "Professional",
        ownerName: ownerName.trim(),
        ownerPhone: ownerPhone.trim(),
        ownerEmail: ownerEmail.trim(),
        adminSetupComplete: true,
      },
    });
  }

  return (
    <div className="fd-dashboard fd-workflow-page super-admin-page">
      <FrontDeskHeader title="Create Salon Admin" variant="super-admin" />
      <nav className="sa-breadcrumb" aria-label="Breadcrumb">
        <Link to="/super-admin/platform-dashboard">Super Admin</Link><span aria-hidden="true">/</span>
        <Link to="/super-admin/create-salon">Create salon</Link><span aria-hidden="true">/</span>
        <strong>Create Salon Admin</strong>
      </nav>
      <Link className="fd-back-link sa-back-link" to="/super-admin/create-salon" state={{
                salonName: draft.salonName, currency: draft.currency, brandTheme: draft.brandTheme, brandPalette: draft.brandPalette, packageName: draft.packageName,
        ownerName, ownerPhone, ownerEmail,
      }}><SalonIcon name="back" />Back to salon setup</Link>
      <form className="fd-card fd-page-panel sa-form-panel" onSubmit={continueToSalonSetup} autoComplete="off">
        <header className="sa-section-heading"><h2>Salon Admin details</h2></header>
        {draft.salonName && <p className="sa-salon-context">Salon: <strong>{draft.salonName}</strong></p>}
        <div className="fd-form-grid sa-form-grid">
          <div className="fd-field floating-field">
            <label htmlFor="sa-admin-name">Owner name <span className="fd-required">*</span></label>
            <input className="fd-input" id="sa-admin-name" name="owner_name" type="text" maxLength={120} required
              value={ownerName} onChange={(event) => setOwnerName(event.target.value)} placeholder=" " />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="sa-admin-phone">Owner phone <span className="fd-required">*</span></label>
            <input className="fd-input" id="sa-admin-phone" name="owner_phone" type="tel" maxLength={30} required
              value={ownerPhone} onChange={(event) => setOwnerPhone(event.target.value)} placeholder=" " />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="sa-admin-email">Owner email <span className="fd-required">*</span></label>
            <input className="fd-input" id="sa-admin-email" name="owner_email" type="email" maxLength={255} required
              value={ownerEmail} onChange={(event) => setOwnerEmail(event.target.value)} placeholder=" " />
          </div>
        </div>
        <p className="sa-security-note">Set the initial password and create the account when you submit the salon setup.</p>
        <div className="fd-form-actions">
          <Link className="fd-control" to="/super-admin/create-salon" state={{ ...draft, ownerName, ownerPhone, ownerEmail }}>Back to salon setup</Link>
          <button className="fd-control fd-primary" type="submit">Continue</button>
        </div>
      </form>
    </div>
  );
}
