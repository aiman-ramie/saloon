import React, { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { setSession, useSession } from "../auth/session";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { DEFAULT_SALON_THEME, getSalonThemeColors, getSalonThemeStyle, SALON_THEMES } from "../../layout/salonThemes.js";
import SalonThemeColorFields from "../../components/SalonThemeColorFields.jsx";
import { settingsLogo, useSettingsSave } from "./settingsApi";

export default function SalonThemeSettingsPage() {
  const session = useSession();
  if (!session?.salon_id || session.role !== "salon_admin" || !session.salon_brand) {
    return <Navigate to="/dashboard" replace />;
  }

  return <PaletteEditor key={session.salon_id} session={session} />;
}

export function SalonThemeSettingsPanel() {
  const session = useSession();
  if (!session?.salon_id || session.role !== "salon_admin" || !session.salon_brand) return null;
  return <PaletteEditor key={session.salon_id} session={session} embedded />;
}

function PaletteEditor({ session, embedded = false }) {
  const brand = session.salon_brand;
  const [brandTheme, setBrandTheme] = useState(brand.brand_theme || DEFAULT_SALON_THEME);
  const [colors, setColors] = useState(() => getSalonThemeColors(brandTheme, brand.brand_palette));
  const { save, pending } = useSettingsSave();
  const logoUrl = settingsLogo(brand.logo_path);
  const initials = brand.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const previewStyle = getSalonThemeStyle(brandTheme, colors);

  function applySavedPalette(data) {
    const savedTheme = data.brand_theme;
    const savedPalette = data.brand_palette;
    setBrandTheme(savedTheme);
    setColors(getSalonThemeColors(savedTheme, savedPalette));
    setSession({
      ...session,
      salon_brand: { ...brand, brand_theme: savedTheme, brand_palette: savedPalette },
    });
  }

  function savePalette(palette) {
    void save("patch", "/salon/theme", { brand_theme: brandTheme, brand_palette: palette },
      "Panel color scheme saved.", applySavedPalette);
  }

  function submit(event) {
    event.preventDefault();
    savePalette(colors);
  }

  function choosePreset(event) {
    const nextTheme = event.target.value;
    setBrandTheme(nextTheme);
    setColors(getSalonThemeColors(nextTheme));
  }

  const intro = (
    <section className={`salon-theme-intro${embedded ? " is-embedded" : " fd-card fd-page-panel"}`} aria-labelledby="salon-theme-title">
        <div className="salon-theme-logo">
          {logoUrl ? <img src={logoUrl} alt={`${brand.name} logo`} /> : <span>{initials}</span>}
        </div>
        <div>
          <h2 id="salon-theme-title">Match your panels to your logo</h2>
          <p>Choose a starting palette, then adjust each color. Changes appear in both Salon Admin and receptionist panels.</p>
        </div>
        <Link className="fd-control" to="/salon-settings/salon-logo-upload">Update logo</Link>
      </section>
  );
  const editor = (
      <form className={`salon-theme-editor${embedded ? " is-embedded" : " fd-card fd-page-panel"}`} onSubmit={submit}>
        <section className="salon-theme-controls" aria-labelledby="salon-theme-controls-title">
          <header className="fd-card-heading">
            <h2 id="salon-theme-controls-title">Your color scheme</h2>
            <div className="salon-theme-preset floating-field si-floating-select">
              <label htmlFor={embedded ? "profile-theme-preset" : "salon-theme-preset"}>Start from a preset</label>
              <select id={embedded ? "profile-theme-preset" : "salon-theme-preset"} className="fd-input" value={brandTheme} onChange={choosePreset} disabled={pending}>
                {SALON_THEMES.map((theme) => <option key={theme.id} value={theme.id}>{theme.name}</option>)}
              </select>
            </div>
          </header>
          <SalonThemeColorFields colors={colors} idPrefix={embedded ? "profile-theme" : "salon-theme"} disabled={pending}
            onChange={(key, value) => setColors((current) => ({ ...current, [key]: value }))} />
          <div className="salon-theme-actions">
            <button className="fd-control" type="button" disabled={pending}
              onClick={() => savePalette(null)}>Reset to selected preset</button>
            <button className="fd-control fd-primary" type="submit" disabled={pending}>
              {pending ? "Saving…" : "Save color scheme"}
            </button>
          </div>
        </section>

        <section className="salon-theme-preview-section" aria-labelledby="salon-theme-preview-title">
          <h2 id="salon-theme-preview-title">Live panel preview</h2>
          <div className="salon-theme-preview" style={previewStyle}>
            <aside className="salon-theme-preview-sidebar">
              <div className="salon-theme-preview-brand">
                {logoUrl ? <img src={logoUrl} alt="" /> : <span>{initials}</span>}
                <strong>{brand.name}</strong>
              </div>
              <div className="salon-theme-preview-link is-active">Overview</div>
              <div className="salon-theme-preview-link">Appointments</div>
              <div className="salon-theme-preview-link">Customers</div>
            </aside>
            <div className="salon-theme-preview-main">
              <div className="salon-theme-preview-card">
                <span>Today’s appointments</span>
                <strong>12</strong>
              </div>
              <button type="button">New booking</button>
            </div>
          </div>
        </section>
      </form>
  );

  if (embedded) {
    return (
      <section className="fd-card fd-page-panel salon-theme-profile-panel" aria-labelledby="salon-theme-profile-title">
        <header className="fd-card-heading settings-section-heading"><h2 id="salon-theme-profile-title">Brand & Appearance</h2></header>
        {intro}
        {editor}
      </section>
    );
  }

  return (
    <div className="fd-dashboard fd-workflow-page settings-page">
      <FrontDeskHeader title="Brand & Appearance" />
      <Link className="fd-back-link" to="/salon-settings/salon-profile"><SalonIcon name="back" />Back to Salon Profile</Link>
      {intro}
      {editor}
    </div>
  );
}
