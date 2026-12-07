import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { DEFAULT_SALON_THEME, getSalonThemeColors, SALON_THEMES } from "../../layout/salonThemes.js";
import SalonThemeColorFields from "../../components/SalonThemeColorFields.jsx";
import { apiError, postPlatform, usePlatformData } from "./platformApi";

const currencyLabels = { PKR: "PKR (Rs)", USD: "USD ($)", AED: "AED (د.إ)" };
const currencyNames = new Intl.DisplayNames(undefined, { type: "currency", fallback: "none" });
const setupSteps = ["Color combination", "Salon details", "Salon Admin details"];

export default function CreateSalonPage() {
  const location = useLocation();
  const draft = location.state || {};
  const result = usePlatformData("/salons/create");
  const [step, setStep] = useState(0);
  const [pending, setPending] = useState(false);
  const [ownerEmail, setOwnerEmail] = useState(draft.ownerEmail || "");
  const [salonName, setSalonName] = useState(draft.salonName || "");
  const [currency, setCurrency] = useState(draft.currency || "");
  const [brandTheme, setBrandTheme] = useState(draft.brandTheme || DEFAULT_SALON_THEME);
  const [brandPalette, setBrandPalette] = useState(() => getSalonThemeColors(draft.brandTheme || DEFAULT_SALON_THEME, draft.brandPalette));
  const [customPalette, setCustomPalette] = useState(Boolean(draft.brandPalette));
  const [packageName, setPackageName] = useState(draft.packageName || "Professional");
  const [ownerName, setOwnerName] = useState(draft.ownerName || "");
  const [ownerPhone, setOwnerPhone] = useState(draft.ownerPhone || "");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [createdSalon, setCreatedSalon] = useState(null);
  const currencies = result.data?.currencies ?? [];
  const selectedCurrency = currencies.includes(currency) ? currency : currencies[0] ?? "";
  const packages = result.data?.packages ?? [];
  const selectedPackage = packages.find((item) => item.name === packageName);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    if (step < setupSteps.length - 1) {
      if (step === 1 && (!selectedPackage || !selectedCurrency)) return;
      setStep(step + 1);
      return;
    }
    if (!selectedPackage || !selectedCurrency) return;

    const payload = {
      salon_name: salonName.trim(),
      currency: selectedCurrency,
      package_id: selectedPackage.id,
      brand_theme: brandTheme,
      brand_palette: customPalette ? brandPalette : null,
      owner_name: ownerName.trim(),
      owner_phone: ownerPhone.trim(),
      owner_email: ownerEmail.trim(),
      initial_password: password,
    };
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
      <Link className="fd-back-link sa-back-link" to="/super-admin/platform-dashboard"><SalonIcon name="back" />Back to Platform Overview</Link>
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
          <ol className="sa-setup-steps" aria-label="Salon setup progress">
            {setupSteps.map((name, index) => (
              <li key={name} aria-current={step === index ? "step" : undefined}>
                <span aria-hidden="true">{index + 1}</span>{name}
              </li>
            ))}
          </ol>
          {step === 0 && (
            <section className="fd-card fd-page-panel sa-form-panel" aria-labelledby="new-salon-theme-title">
              <header className="sa-section-heading"><h2 id="new-salon-theme-title">Color combination</h2></header>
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
                <details className="sa-theme-customizer">
                  <summary className="fd-control">Customize colors <SalonIcon name="down" size={16} /></summary>
                  <div className="mt-3">
                    <SalonThemeColorFields colors={brandPalette} idPrefix="create-salon-theme" disabled={pending}
                      onChange={(key, value) => {
                        setBrandPalette((current) => ({ ...current, [key]: value }));
                        setCustomPalette(true);
                      }} />
                  </div>
                </details>
              </fieldset>
            </section>
          )}
          {step === 1 && <section className="fd-card fd-page-panel sa-form-panel" aria-labelledby="new-salon-details-title">
            <header className="sa-section-heading"><h2 id="new-salon-details-title">Salon details</h2></header>
            <div className="sa-salon-form-grid">
              <div className="fd-field floating-field">
                <label htmlFor="new-salon-name">Salon name <span className="fd-required">*</span></label>
                <input className="fd-input" id="new-salon-name" name="salon_name" type="text" maxLength={120} required value={salonName}
                  onChange={(event) => { setSalonName(event.target.value); setErrorMessage(""); }} placeholder=" " />
              </div>
              <div className="fd-field floating-field si-floating-select">
                <label htmlFor="new-salon-currency">Currency <span className="fd-required">*</span></label>
                <select className="fd-input" id="new-salon-currency" name="currency" required value={selectedCurrency} disabled={pending || !currencies.length} onChange={(event) => setCurrency(event.target.value)}>
                  {currencies.map((code) => <option key={code} value={code}>{currencyLabels[code] ?? (currencyNames.of(code) ? `${code} — ${currencyNames.of(code)}` : code)}</option>)}
                </select>
              </div>
              <div className="fd-field floating-field si-floating-select">
                <label htmlFor="new-salon-package">Package <span className="fd-required">*</span></label>
                <select className="fd-input" id="new-salon-package" name="package_id" required value={packageName} onChange={(event) => setPackageName(event.target.value)}>
                  {packages.map(({ id, name }) => <option key={id} value={name}>{name}</option>)}
                </select>
              </div>
            </div>
          </section>}
          {step === 2 && <section className="fd-card fd-page-panel sa-form-panel" aria-labelledby="new-salon-admin-title">
            <header className="sa-section-heading"><h2 id="new-salon-admin-title">Salon Admin details</h2></header>
            <div className="sa-salon-admin-grid">
              <div className="fd-field floating-field">
                <label htmlFor="new-owner-name">Owner name <span className="fd-required">*</span></label>
                <input className="fd-input" id="new-owner-name" name="owner_name" type="text" maxLength={120} required value={ownerName}
                  onChange={(event) => setOwnerName(event.target.value)} placeholder=" " />
              </div>
              <div className="fd-field floating-field">
                <label htmlFor="new-owner-phone">Owner phone <span className="fd-required">*</span></label>
                <input className="fd-input" id="new-owner-phone" name="owner_phone" type="tel" maxLength={30} pattern={String.raw`\+?[0-9][0-9 \(\)\-]*`} required value={ownerPhone}
                  onChange={(event) => setOwnerPhone(event.target.value)} placeholder=" " />
              </div>
              <div className="fd-field floating-field">
                <label htmlFor="new-owner-email">Owner email <span className="fd-required">*</span></label>
                <input className="fd-input" id="new-owner-email" name="owner_email" type="email" required maxLength={255}
                  value={ownerEmail} onChange={(event) => setOwnerEmail(event.target.value)} placeholder=" " />
              </div>
              <div className="fd-field floating-field">
                <label htmlFor="new-owner-password">Initial password <span className="fd-required">*</span></label>
                <input className="fd-input" id="new-owner-password" name="initial_password" type="password" autoComplete="new-password"
                  minLength={8} maxLength={72} required value={password} onChange={(event) => { setPassword(event.target.value); setErrorMessage(""); }}
                  placeholder=" " />
              </div>
            </div>
          </section>}
          {step === 1 && result.loading && <p role="status">Loading currencies and packages…</p>}
          {result.error && <p className="fd-form-error" role="alert">{result.error}</p>}
          {step === 1 && result.data && !selectedPackage && <p className="fd-form-error" role="alert">The selected package is unavailable. Choose another package.</p>}
          {errorMessage && <p className="fd-form-error" role="alert">{errorMessage}</p>}
          <div className="sa-form-footer">
            {step === 0 ? <Link className="fd-control" to="/super-admin/platform-dashboard">Cancel</Link>
              : <button className="fd-control" type="button" disabled={pending} onClick={() => { setErrorMessage(""); setStep(step - 1); }}>Back</button>}
            <button className="fd-control fd-primary" type="submit" disabled={pending || (step > 0 && (!selectedPackage || !selectedCurrency))}>
              {step < setupSteps.length - 1 ? "Continue" : pending ? "Creating…" : "Create salon"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
