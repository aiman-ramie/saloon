import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import FrontDeskHeader from "../layout/FrontDeskHeader.jsx";
import SalonIcon from "../layout/SalonIcon.jsx";
import { DEFAULT_SALON_THEME, getSalonThemeColors, SALON_THEMES } from "../layout/salonThemes.js";
import SalonThemeColorFields from "../salon-settings/SalonThemeColorFields.jsx";
import { apiError, postPlatform, usePlatformData } from "./platformApi";

const currencyLabels = { PKR: "PKR (Rs)", USD: "USD ($)", AED: "AED (د.إ)" };
const packageNames = ["Basic", "Professional", "Enterprise"];

export default function CreateSalonPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const draft = location.state || {};
  const result = usePlatformData("/salons/create");
  const [pending, setPending] = useState(false);
  const [ownerEmail, setOwnerEmail] = useState(draft.ownerEmail || "");
  const [salonName, setSalonName] = useState(draft.salonName || "");
  const [currency, setCurrency] = useState(draft.currency || "PKR");
  const [brandTheme, setBrandTheme] = useState(draft.brandTheme || DEFAULT_SALON_THEME);
  const [brandPalette, setBrandPalette] = useState(() => getSalonThemeColors(draft.brandTheme || DEFAULT_SALON_THEME, draft.brandPalette));
  const [customPalette, setCustomPalette] = useState(Boolean(draft.brandPalette));
  const [packageName, setPackageName] = useState(draft.packageName || "Professional");
  const [ownerName, setOwnerName] = useState(draft.ownerName || "");
  const [ownerPhone, setOwnerPhone] = useState(draft.ownerPhone || "");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [createdSalon, setCreatedSalon] = useState(null);
  const packages = result.data?.packages ?? [];
  const selectedPackage = packages.find((item) => item.name === packageName);

  function openAdminSetup() {
    navigate("/super-admin/create-salon-admin", {
      state: { salonName, currency, brandTheme, brandPalette: customPalette ? brandPalette : null, packageName, ownerName, ownerPhone, ownerEmail },
    });
  }

  async function submit(event) {
    event.preventDefault();
    if (pending || !selectedPackage) return;
    const payload = Object.fromEntries(new FormData(event.currentTarget));
    payload.package_id = selectedPackage.id;
    payload.brand_palette = customPalette ? brandPalette : null;
    setErrorMessage("");
    setPending(true);
    try {
      const created = await postPlatform("/salons", payload);
      setCreatedSalon({
        id: created.salon_id, name: salonName.trim(), packageName: selectedPackage.name, username: created.username,
      });
      setPassword("");
    } catch (error) {
      setErrorMessage(apiError(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="fd-dashboard fd-workflow-page super-admin-page">
      <FrontDeskHeader title="Create Salon & Assign Package" variant="super-admin" />
      <nav className="sa-breadcrumb" aria-label="Breadcrumb"><Link to="/super-admin/platform-dashboard">Super Admin</Link><span aria-hidden="true">/</span><strong>Create Salon & Assign Package</strong></nav>
      <Link className="fd-back-link sa-back-link" to="/super-admin/platform-dashboard"><SalonIcon name="back" />Back to platform dashboard</Link>
      {createdSalon ? (
        <section className="fd-card sa-success-panel" role="status">
          <SalonIcon name="check" />
          <div><h2>Salon created</h2><p><strong>{createdSalon.name}</strong> was added with the {createdSalon.packageName} package.</p>
            <p>The owner can sign in with username <strong>{createdSalon.username}</strong> and the initial password.</p>
          </div>
          <div className="sa-success-actions">
            <Link className="fd-control" to={`/super-admin/salon-details/${createdSalon.id}`}>View salon</Link>
            <Link className="fd-control fd-primary" to="/super-admin/registered-salons">Registered salons</Link>
          </div>
        </section>
      ) : (
        <form className="sa-create-form" onSubmit={submit} autoComplete="off">
          <section className="fd-card fd-page-panel sa-form-panel" aria-labelledby="new-salon-details-title">
            <header className="sa-section-heading"><h2 id="new-salon-details-title">Salon details</h2></header>
            <div className="sa-salon-form-grid">
              <div className="fd-field">
                <label htmlFor="new-salon-name">Salon name <span className="fd-required">*</span></label>
                <input className="fd-input" id="new-salon-name" name="salon_name" type="text" maxLength={120} required value={salonName}
                  onChange={(event) => { setSalonName(event.target.value); setErrorMessage(""); }} placeholder="Enter salon name" />
              </div>
              <div className="fd-field">
                <label htmlFor="new-salon-currency">Currency <span className="fd-required">*</span></label>
                <select className="fd-input" id="new-salon-currency" name="currency" required value={currency} onChange={(event) => setCurrency(event.target.value)}>
                  {Object.entries(currencyLabels).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
                </select>
              </div>
              <div className="fd-field">
                <label htmlFor="new-salon-package">Package <span className="fd-required">*</span></label>
                <select className="fd-input" id="new-salon-package" name="package_id" required value={packageName} onChange={(event) => setPackageName(event.target.value)}>
                  {packageNames.map((name) => <option key={name} value={name}>{name}</option>)}
                </select>
              </div>
              <fieldset className="fd-field sa-theme-field">
                <legend>Salon color scheme <span className="fd-required">*</span></legend>
                <div className="sa-theme-grid">
                  {SALON_THEMES.map((theme) => (
                    <label className="sa-theme-option" key={theme.id}>
                      <input type="radio" name="brand_theme" value={theme.id} required
                        checked={brandTheme === theme.id} onChange={() => {
                          setBrandTheme(theme.id);
                          setBrandPalette(getSalonThemeColors(theme.id));
                          setCustomPalette(false);
                        }} />
                      <span className="sa-theme-card">
                        <span className="sa-theme-swatches" aria-hidden="true">
                          {[theme.colors.primary, theme.colors.text, theme.colors.background, theme.colors.surfaceAlt, theme.colors.muted]
                            .map((color, index) => <span key={index} style={{ backgroundColor: color }} />)}
                        </span>
                        <strong>{theme.name}</strong>
                        <small>{theme.description}</small>
                      </span>
                    </label>
                  ))}
                </div>
                <small className="sa-theme-help">Applied across the Salon Admin and receptionist panels.</small>
                <div className="sa-theme-customizer">
                  <h3>Customize this salon’s colors</h3>
                  <p>Adjust the selected palette now, or leave it unchanged to use the preset.</p>
                  <SalonThemeColorFields colors={brandPalette} idPrefix="create-salon-theme" disabled={pending}
                    onChange={(key, value) => {
                      setBrandPalette((current) => ({ ...current, [key]: value }));
                      setCustomPalette(true);
                    }} />
                </div>
              </fieldset>
            </div>
          </section>
          <section className="fd-card fd-page-panel sa-form-panel" aria-labelledby="new-salon-admin-title">
            <header className="sa-section-heading"><h2 id="new-salon-admin-title">Salon Admin</h2></header>
            <div className="sa-salon-admin-grid">
              <div className="fd-field">
                <label htmlFor="new-owner-name">Owner name <span className="fd-required">*</span></label>
                <input className="fd-input" id="new-owner-name" name="owner_name" type="text" maxLength={120} required value={ownerName}
                  onChange={(event) => setOwnerName(event.target.value)} placeholder="Enter salon owner name" />
              </div>
              <div className="fd-field">
                <label htmlFor="new-owner-phone">Owner phone <span className="fd-required">*</span></label>
                <input className="fd-input" id="new-owner-phone" name="owner_phone" type="tel" maxLength={30} pattern={String.raw`\+?[0-9][0-9 \(\)\-]*`} required value={ownerPhone}
                  onChange={(event) => setOwnerPhone(event.target.value)} placeholder="+923XX-XXXXXXX" />
              </div>
              <div className="fd-field">
                <label htmlFor="new-owner-email">Owner email <span className="fd-required">*</span></label>
                <input className="fd-input" id="new-owner-email" name="owner_email" type="email" required maxLength={255}
                  value={ownerEmail} onChange={(event) => setOwnerEmail(event.target.value)} placeholder="owner@example.com" />
              </div>
              <div className="fd-field">
                <label htmlFor="new-owner-password">Initial password <span className="fd-required">*</span></label>
                <input className="fd-input" id="new-owner-password" name="initial_password" type="password" autoComplete="new-password"
                  minLength={8} maxLength={72} required value={password} onChange={(event) => { setPassword(event.target.value); setErrorMessage(""); }}
                  placeholder="At least 8 characters" />
              </div>
              <div className="sa-admin-setup-link">
                <button className="sa-link-button" type="button" onClick={openAdminSetup}><SalonIcon name="arrow" />Set up Salon Admin</button>
                <p>Enter owner details and the initial password for this salon account.</p>
              </div>
            </div>
          </section>
          <p className="sa-security-note">The initial password is sent to Laravel when you create the salon.</p>
          {draft.adminSetupComplete && <p className="fd-form-message" role="status">Salon Admin details were added. Enter the initial password to finish salon setup.</p>}
          {result.loading && <p role="status">Loading packages…</p>}
          {result.error && <p className="fd-form-error" role="alert">{result.error}</p>}
          {result.data && !selectedPackage && <p className="fd-form-error" role="alert">The selected package is unavailable. Choose another package.</p>}
          {errorMessage && <p className="fd-form-error" role="alert">{errorMessage}</p>}
          <div className="sa-form-footer">
            <Link className="fd-control" to="/super-admin/platform-dashboard">Cancel</Link>
            <button className="fd-control fd-primary" type="submit" disabled={pending || !selectedPackage}><SalonIcon name="plus" />{pending ? "Creating…" : "Create salon"}</button>
          </div>
        </form>
      )}
    </div>
  );
}
