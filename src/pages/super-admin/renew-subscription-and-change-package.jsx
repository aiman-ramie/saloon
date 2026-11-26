import "../../styles/pages/super-admin/renew-subscription-and-change-package.css";
import React, { useState } from "react";
import { Check, X } from "lucide-react";

export const route = "/super-admin/renew-subscription-and-change-package";
export const category = "Super Admin";
export const title = "Renew Subscription and Change Package";

function RenewSubscriptionAndChangePackage() {
  const [notice, setNotice] = useState("");
  const [renewalType, setRenewalType] = useState("renewal");
  const [newPackage, setNewPackage] = useState("Professional");

  function submit(event) {
    event.preventDefault();
    setNotice(`Preview only. ${renewalType === "upgrade" ? "Immediate upgrade" : "Renewal"} was not recorded.`);
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Renewal and immediate upgrade use different effective dates and are separate actions.</p></div></div>
      <section className="panel form-panel renewal-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">SUBSCRIPTION S-001</span><h2>Elite Salon</h2><p>Current package: Basic · Status: Active · Current expiry: 28 Nov 2026</p></div><span className="status-pill status-good"><span /> Active</span></div>
        <form onSubmit={submit}>
          <div className="renewal-mode">
            <label className={`renewal-option ${renewalType === "renewal" ? "renewal-option-active" : ""}`}><input type="radio" name="renewalType" value="renewal" checked={renewalType === "renewal"} onChange={() => setRenewalType("renewal")} /><span><strong>Normal renewal</strong><small>Starts after the active term ends.</small></span></label>
            <label className={`renewal-option ${renewalType === "upgrade" ? "renewal-option-active" : ""}`}><input type="radio" name="renewalType" value="upgrade" checked={renewalType === "upgrade"} onChange={() => { setRenewalType("upgrade"); if (newPackage === "Basic") setNewPackage("Professional"); }} /><span><strong>Immediate upgrade</strong><small>Activates the higher package now.</small></span></label>
          </div>
          <div className="form-grid">
            <label className="form-field"><span>Salon (locked)</span><input value="S-001 · Elite Salon" readOnly aria-readonly="true" /></label>
            <label className="form-field"><span>Existing package</span><input value="Basic" readOnly aria-readonly="true" /></label>
            <label className="form-field"><span>New package <b>*</b></span><select value={newPackage} onChange={(event) => setNewPackage(event.target.value)} required><option disabled={renewalType === "upgrade"}>Basic</option><option>Professional</option><option>Enterprise</option></select></label>
            <label className="form-field"><span>{renewalType === "upgrade" ? "Upgrade effective date" : "Renewal start"}</span><input value={renewalType === "upgrade" ? "Immediate · upon confirmation" : "29 Nov 2026 · day after current expiry"} readOnly aria-readonly="true" /></label>
            <label className="form-field"><span>New expiry <b>*</b></span><input type="date" defaultValue="2027-11-28" required /></label>
            <label className="form-field renewal-note"><span>Renewal note (optional)</span><textarea placeholder="Retained in subscription history" /></label>
          </div>
          <div className="renewal-pricing-note">{renewalType === "upgrade" ? "Immediate upgrade uses the full configured new-package price. No credit is applied for unused time." : "Package pricing is read from the configured catalog; no price is invented in this preview."}</div>
          <div className="form-footer"><span>Previous package and expiry remain in subscription history.</span><div><button className="button button-quiet" type="reset">Clear form</button><button className="button button-primary" type="submit"><Check size={16} />{renewalType === "upgrade" ? "Confirm immediate upgrade" : "Confirm renewal"}</button></div></div>
        </form>
      </section>
      {notice && <div className="toast" role="status"><Check size={17} />{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}

export default RenewSubscriptionAndChangePackage;
