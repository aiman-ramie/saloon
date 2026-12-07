import React, { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { confirmAction, showToast } from "../../components/feedback.js";
import { formatSuperAdminDate } from "./superAdminData.js";
import { apiError, lastCoveredDay, postPlatform, usePlatformData } from "./platformApi";

import PackageHistory from "./PackageHistory.jsx";

export default function RenewSubscriptionPage() {
  const { salonId } = useParams();
  const [searchParams] = useSearchParams();
  const result = usePlatformData(`/salons/${salonId}/renew`);

  return (
    <div className="fd-dashboard fd-workflow-page super-admin-page">
      <FrontDeskHeader title="Renew Subscription & Change Package" variant="super-admin" />
      <nav className="sa-breadcrumb" aria-label="Breadcrumb"><Link to="/super-admin/platform-dashboard">Super Admin</Link><span aria-hidden="true">/</span><Link to="/super-admin/registered-salons">Registered Salons</Link><span aria-hidden="true">/</span><strong>Renew Subscription & Change Package</strong></nav>
      <Link className="fd-back-link sa-back-link" to="/super-admin/registered-salons"><SalonIcon name="back" />Back to registered salons</Link>
      {result.loading && <p role="status">Loading subscription…</p>}
      {result.error && <p className="fd-form-error" role="alert">{result.error}</p>}
      {result.data && <SubscriptionForm key={`${salonId}-${searchParams.get("tab")}`} data={result.data}
        initialMode={searchParams.get("tab") === "change" ? "change" : "renew"} />}
    </div>
  );
}

function SubscriptionForm({ data, initialMode }) {
  const salon = data.salon;
  const term = data.current_or_latest_subscription;
  const today = data.today;
  const endDate = term?.ends_before?.slice(0, 10);
  const active = endDate > today;
  const [mode, setMode] = useState(initialMode);
  const [packageId, setPackageId] = useState(String(term?.package_id ?? ""));
  const [startDate, setStartDate] = useState(initialMode === "renew" && active ? endDate : today);
  const [renewalNote, setRenewalNote] = useState("");
  const [saved, setSaved] = useState(null);
  const [pending, setPending] = useState(false);
  const currentPackage = data.packages.find((item) => item.id === term?.package_id);
  const changing = mode === "change";
  const choices = data.packages.filter((item) => String(item.id) !== String(term?.package_id));
  const minStart = !changing && active ? endDate : today;
  const selected = choices.find((item) => String(item.id) === packageId) ?? choices[0];
  const blocked = Boolean(data.scheduled_subscription);

  function chooseMode(nextMode) {
    setMode(nextMode);
    setStartDate(nextMode === "renew" && active ? endDate : today);
  }

  async function submit(event) {
    event.preventDefault();
    if (pending || saved || blocked) return;
    if (!startDate || startDate < minStart) {
      showToast(`Choose a start date on or after ${formatSuperAdminDate(minStart)}.`, "error");
      event.currentTarget.elements.namedItem("starts_on").focus();
      return;
    }
    if (changing && !selected) {
      showToast("Select an available package.", "error");
      return;
    }
    if (!changing && !term) {
      showToast("Choose a package before renewing this salon.", "error");
      return;
    }
    setPending(true);
    try {
      if (changing && active && startDate < endDate) {
        const confirmed = await confirmAction({
          title: "Change package?",
          message: "The new package will replace the remaining time on the current term.",
          confirmLabel: "Change package",
        });
        if (!confirmed) return;
      }

      const subscription = await postPlatform(`/salons/${salon.id}/renew`, {
        action: changing ? "change_package" : "renew",
        ...(changing && { package_id: selected.id }),
        starts_on: startDate,
        renewal_note: renewalNote.trim() || null,
      });
      setSaved(subscription);
      const scheduled = subscription.starts_on > today;
      showToast(changing
        ? (scheduled ? "Package change scheduled." : "Package changed.")
        : (scheduled ? "Renewal scheduled." : "Subscription renewed."));
    } catch (failure) {
      showToast(apiError(failure), "error");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <section className="fd-card sa-context-panel" aria-labelledby="renewal-context-title">
        <header className="sa-section-heading"><h2 id="renewal-context-title">Salon context</h2></header>
        <div className="sa-context-grid">
          <div><span>Salon name</span><strong>{salon.name}</strong></div>
          <div><span>Current package</span><strong>{currentPackage?.name ?? "—"}</strong></div>
          <div><span>Expiry date</span><strong>{formatSuperAdminDate(lastCoveredDay(term?.ends_before))}</strong></div>
        </div>
      </section>
      <div className="sa-tabs" role="tablist" aria-label="Subscription action">
        <button className={mode === "renew" ? "is-active" : ""} type="button" role="tab" aria-selected={mode === "renew"} disabled={pending || Boolean(saved)} onClick={() => chooseMode("renew")}>Renew subscription</button>
        <button className={mode === "change" ? "is-active" : ""} type="button" role="tab" aria-selected={mode === "change"} disabled={pending || Boolean(saved)} onClick={() => chooseMode("change")}>Change package</button>
      </div>
      <form className="fd-card fd-page-panel sa-renew-form" onSubmit={submit} noValidate>
        <div className="sa-renew-grid">
          <div className="fd-field">
            <label htmlFor="renew-start-date">Subscription start date <span className="fd-required">*</span></label>
            <input className="fd-input" id="renew-start-date" name="starts_on" type="date" required min={minStart} value={startDate} readOnly={pending || Boolean(saved)}
              onChange={(event) => setStartDate(event.target.value)} />
          </div>
          <div className={"fd-field" + (!changing ? " floating-field" : " floating-field si-floating-select")}>
            <label htmlFor="renew-package">Package <span className="fd-required">*</span></label>
            {changing ? <select className="fd-input" id="renew-package" name="package_id" required value={selected?.id ?? ""} disabled={!choices.length || Boolean(saved)}
              onChange={(event) => setPackageId(event.target.value)}>
              {!choices.length && <option value="">No eligible packages</option>}
              {choices.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select> : <input className="fd-input" id="renew-package" value={currentPackage?.name ?? "No assigned package"} placeholder=" " readOnly />}
          </div>
        </div>
        <div className="sa-info-note"><SalonIcon name="help" size={19} /><span>{changing ? "Choose today or a future date. An early change replaces the remaining time on the current term." : "Renewal keeps the current package and starts after the current term expires."}</span></div>
        <div className="fd-field sa-renewal-note floating-field">
          <label htmlFor="renewal-note">Renewal note <span>(optional)</span></label>
          <textarea className="fd-input fd-textarea" id="renewal-note" name="renewal_note" maxLength={1000} value={renewalNote}
            onChange={(event) => setRenewalNote(event.target.value)} placeholder=" " />
        </div>
        {blocked && <p className="fd-form-message">A subscription is already scheduled for {formatSuperAdminDate(data.scheduled_subscription.starts_on)}.</p>}
        <div className="fd-form-actions">
          <Link className="fd-control" to={`/super-admin/salon-details/${salon.id}`}>{saved ? "View salon" : "Cancel"}</Link>
          <button className="fd-control fd-primary" type="submit" disabled={pending || Boolean(saved) || blocked}>{pending ? "Saving…" : mode === "renew" ? "Confirm renewal" : "Confirm package change"}</button>
        </div>
      </form>
      <section className="fd-card fd-page-panel sa-detail-panel">
        <PackageHistory brand={salon} terms={saved?.subscription_history ?? data.subscription_history} today={today} />
      </section>
    </>
  );
}
