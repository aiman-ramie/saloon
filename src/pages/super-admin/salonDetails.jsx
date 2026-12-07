import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { DEFAULT_SALON_THEME, getSalonThemeColors, SALON_THEMES } from "../../layout/salonThemes.js";
import SalonThemeColorFields from "../../components/SalonThemeColorFields.jsx";
import { settingsLogo } from "../salon-settings/settingsApi";
import { formatSuperAdminDate } from "./superAdminData.js";

import { apiError, salonRow, updatePlatform, usePlatformData } from "./platformApi";

import ChangeOwnerPassword from "./ChangeOwnerPassword.jsx";
import PackageHistory from "./PackageHistory.jsx";

export default function SalonDetailsPage() {
  const { salonId } = useParams();
  const result = usePlatformData(`/salons/${salonId}`);
  const [editing, setEditing] = useState(false);
  const [savedRow, setSavedRow] = useState(null);
  const [savedBrand, setSavedBrand] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [brandTheme, setBrandTheme] = useState(DEFAULT_SALON_THEME);
  const [brandPalette, setBrandPalette] = useState(() => getSalonThemeColors(DEFAULT_SALON_THEME));
  const [customPalette, setCustomPalette] = useState(false);
  const record = String(savedRow?.salon_id) === salonId ? savedRow : result.data?.salon;
  const salon = record && salonRow(record);
  const salonBrand = String(savedBrand?.salon_id) === salonId ? savedBrand : result.data?.salon_brand;
  const logoUrl = settingsLogo(salonBrand?.logo_path);
  const logoName = salonBrand?.name ?? record?.salon_name ?? "Salon";
  const logoInitials = logoName.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  useEffect(() => {
    if (editing || !salonBrand) return;
    const theme = salonBrand.brand_theme || DEFAULT_SALON_THEME;
    setBrandTheme(theme);
    setBrandPalette(getSalonThemeColors(theme, salonBrand.brand_palette));
    setCustomPalette(Boolean(salonBrand.brand_palette));
  }, [editing, salonBrand]);

  async function save(event) {
    event.preventDefault();
    if (!editing || pending) return;
    setPending(true);
    setError("");
    try {
      const fields = Object.fromEntries(new FormData(event.currentTarget));
      const palette = customPalette ? brandPalette : null;
      setSavedRow(await updatePlatform(`/salons/${salonId}`, {
        salon_name: fields.salon_name,
        owner_name: fields.owner_name,
        owner_phone: fields.owner_phone,
        owner_email: fields.owner_email,
        brand_theme: brandTheme,
        brand_palette: palette,
      }));
      setSavedBrand({
        ...salonBrand, salon_id: Number(salonId), name: fields.salon_name, brand_theme: brandTheme, brand_palette: palette,
      });
      setEditing(false);
    } catch (failure) {
      setError(apiError(failure));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="fd-dashboard fd-workflow-page super-admin-page">
      <FrontDeskHeader title="Salon Details" variant="super-admin" />
      <nav className="sa-breadcrumb" aria-label="Breadcrumb">
        <Link to="/super-admin/platform-dashboard">Super Admin</Link><span aria-hidden="true">/</span>
        <Link to="/super-admin/registered-salons">Registered Salons</Link><span aria-hidden="true">/</span>
        <strong>Salon Details</strong>
      </nav>
      {result.loading ? <p role="status">Loading salon…</p> : result.error ? <p className="fd-form-error" role="alert">{result.error}</p> : !salon ? (
        <section className="fd-card sa-not-found">
          <h2>Salon not found</h2>
          <p>This salon is unavailable.</p>
          <Link className="fd-control" to="/super-admin/registered-salons">Back to registered salons</Link>
        </section>
      ) : (
        <>
          <Link className="fd-back-link sa-back-link" to="/super-admin/registered-salons"><SalonIcon name="back" />Back to Registered Salons</Link>
          <section className="fd-card fd-page-panel sa-detail-panel" aria-labelledby="salon-information-title">
            <header className="sa-section-heading d-flex justify-content-between align-items-center gap-3">
              <h2 id="salon-information-title">Salon Information</h2>
              {!editing && record.owner_id && <button className="fd-control fd-primary" type="button" onClick={() => setEditing(true)}>Edit salon</button>}
            </header>
            {!editing && savedRow === record && <p className="fd-form-message" role="status">Salon information updated.</p>}
            <div className="sa-salon-logo">
              <div className="settings-logo-preview" aria-label={`${logoName} logo`}>
                {logoUrl ? <img src={logoUrl} alt={`${logoName} logo`} /> : logoInitials}
              </div>
              <div><strong>Salon logo</strong><p>{logoUrl ? "Current salon logo" : "No salon logo uploaded yet."}</p></div>
            </div>
            <form key={`${salonId}-${editing}`} onSubmit={save} autoComplete="off">
              <div className="sa-detail-grid">
                {[
                  ["salon_name", "Salon name", "text", 120],
                  ["owner_name", "Owner name", "text", 120],
                  ["owner_phone", "Owner phone", "tel", 30],
                  ["owner_email", "Owner email", "email", 255],
                ].map(([name, label, type, maxLength]) => (
                  <div className="fd-field floating-field" key={name}>
                    <label htmlFor={`detail-${name}`}>{label}</label>
                    <input className="fd-input" id={`detail-${name}`} name={name} type={type}
                      defaultValue={record[name] ?? ""} readOnly={!editing || pending} required={editing} maxLength={maxLength}  placeholder=" "/>
                  </div>
                ))}
                <div className="fd-field floating-field"><label htmlFor="detail-registration-date">Registration date</label><input className="fd-input" id="detail-registration-date" readOnly value={formatSuperAdminDate(salon.registeredOn)} placeholder=" " /></div>
                <div className="fd-field floating-field"><label htmlFor="detail-package">Current package</label><input className="fd-input" id="detail-package" readOnly value={salon.packageName} placeholder=" " /></div>
                <div className="fd-field"><label>Status</label><div className="sa-readonly-status"><span className={`sa-status-badge ${salon.status === "Active" ? "is-active" : salon.status === "Expired" ? "is-expired" : "is-expiring"}`}>{salon.status}</span></div></div>
                <div className="fd-field floating-field"><label htmlFor="detail-expiry-date">Expiry date</label><input className="fd-input" id="detail-expiry-date" readOnly value={formatSuperAdminDate(salon.expiryDate)} placeholder=" " /></div>
              </div>
              <fieldset className="fd-field sa-theme-field sa-detail-theme-field">
                <legend>Salon color scheme</legend>
                <label className="salon-theme-preset" htmlFor="detail-brand-theme">
                  <span>Starting preset</span>
                  <select className="fd-input" id="detail-brand-theme" value={brandTheme} disabled={!editing || pending}
                    onChange={(event) => {
                      setBrandTheme(event.target.value);
                      setBrandPalette(getSalonThemeColors(event.target.value));
                      setCustomPalette(false);
                    }}>
                    {SALON_THEMES.map((theme) => <option key={theme.id} value={theme.id}>{theme.name}</option>)}
                  </select>
                </label>
                <SalonThemeColorFields colors={brandPalette} idPrefix="detail-salon-theme" disabled={!editing || pending}
                  onChange={(key, value) => {
                    setBrandPalette((current) => ({ ...current, [key]: value }));
                    setCustomPalette(true);
                  }} />
              </fieldset>
              {editing && <div className="fd-form-actions">
                <button className="fd-control" type="button" disabled={pending} onClick={() => { setEditing(false); setError(""); }}>Cancel</button>
                <button className="fd-control fd-primary" type="submit" disabled={pending}>{pending ? "Saving…" : "Save changes"}</button>
              </div>}
              {error && <p className="fd-form-error" role="alert">{error}</p>}
            </form>
            {record.owner_id && <div data-export-omit><ChangeOwnerPassword key={salonId} salonId={salonId} /></div>}
            <div className="sa-detail-action">
              <Link className="fd-control fd-primary" to={`/super-admin/renew-subscription/${salon.id}?tab=renew`}>
                <SalonIcon name="calendar" />Renew subscription
              </Link>
            </div>
            <PackageHistory brand={{ ...result.data?.salon_brand, name: record?.salon_name, phone: record?.owner_phone, email: record?.owner_email }} terms={result.data.subscription_history} today={result.data.today} />
          </section>
        </>
      )}
    </div>
  );
}
