import React from "react";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../layout/FrontDeskHeader.jsx";
import SalonIcon from "../layout/SalonIcon.jsx";
import { settingsLogo, useSettingsData } from "./settingsApi";
import SalonLocalTime from "./SalonLocalTime.jsx";
import { lastCoveredDay } from "../super-admin/platformApi";
import { formatSettingsDate } from "./salonSettingsData.js";
import SettingsLoad from "./SettingsLoad.jsx";
import { SalonThemeSettingsPanel } from "./salonThemeSettings.jsx";
export default function SalonProfilePage() {
  const result = useSettingsData("/salon/profile");
  const subscription = useSettingsData("/salon/subscription", { per_page: 1 });
  if (!result.data) return <SettingsLoad result={result} />;
  const profile = result.data;
  const current = subscription.data?.current_subscription;
  const term = current ?? subscription.data?.history?.data?.[0];
  const initials = profile.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const logoUrl = settingsLogo(profile.logo_path);
  const address = [profile.address, profile.city, profile.country].filter(Boolean).join(", ");

  return (
    <div className="fd-dashboard fd-workflow-page settings-page">
      <FrontDeskHeader title="Salon Profile" exportReady={!subscription.loading} exportBrand={profile}>
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>
      <Link className="fd-back-link" to="/salon-settings"><SalonIcon name="back" />Back to Salon Settings</Link>

      <section className="fd-card fd-page-panel settings-profile-panel" aria-labelledby="salon-profile-overview-title">
        <header className="fd-card-heading settings-section-heading">
          <h2 id="salon-profile-overview-title">Salon Profile overview</h2>
          <div className="settings-profile-actions">
            <Link className="fd-control" to="/salon-settings/salon-profile-edit"><SalonIcon name="edit" />Edit profile</Link>
          </div>
        </header>
        <div className="settings-profile-summary">
          <div className="settings-salon-mark" aria-label={`${profile.name} initials`}>{logoUrl ? <img src={logoUrl} alt={`${profile.name} logo`} className="img-fluid rounded" /> : initials}</div>
          <div className="settings-profile-contact">
            <h3>{profile.name}</h3>
            {profile.phone && <p><SalonIcon name="phone" />{profile.phone}</p>}
            {profile.email && <p><SalonIcon name="mail" /><span className="visually-hidden">Owner email</span> {profile.email}</p>}
            <p>
              <SalonIcon name="home" />
              <strong>Address (required)</strong>
              {profile.address ? address : "—"}
            </p>
            <p>
              <SalonIcon name="calendar" />
              <strong>Timezone (required)</strong>
              {profile.timezone?.replaceAll("_", " ") || "—"}
            </p>
            <SalonLocalTime timezone={profile.timezone} />
          </div>
        </div>
      </section>
      <SalonThemeSettingsPanel />
      <section className="fd-card fd-page-panel settings-subscription-panel" aria-labelledby="profile-subscription-title">
        <h2 className="fd-section-title" id="profile-subscription-title">Subscription</h2>
        <SettingsLoad result={subscription} />
        {subscription.data && (term ? (
          <dl className="settings-subscription-grid mb-0">
            <div><dt>Package</dt><dd>{term.package_name}</dd></div>
            <div><dt>Status</dt><dd>{current ? "Active" : term.superseded_at ? "Superseded" : term.starts_on > subscription.data.today ? "Scheduled" : "Expired"}</dd></div>
            <div><dt>Start date</dt><dd>{formatSettingsDate(term.starts_on)}</dd></div>
            <div><dt>Expiry date</dt><dd>{formatSettingsDate(lastCoveredDay(term.ends_before))}</dd></div>
          </dl>
        ) : <p>No subscription yet.</p>)}
      </section>
    </div>
  );
}
