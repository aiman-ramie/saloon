import "../../styles/pages/salon-settings/salon-profile.css";
import React, { useState } from "react";
import { Link } from "react-router-dom";

export const route = "/salon-settings/salon-profile";
export const category = "Salon Settings";
export const title = "Salon Profile";

function SalonProfile() {
  const [notice, setNotice] = useState("");

  function submit(event) {
    event.preventDefault();
    setNotice("Preview only. Salon business settings were not saved.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Business identity and timezone used for appointments, attendance, closing and reports.</p></div><div className="heading-actions"><Link className="button button-outline" to="/salon-settings/my-profile">My Profile</Link><Link className="button button-outline" to="/salon-settings/opening-hours">Opening hours</Link><Link className="button button-primary" to="/salon-settings/holidays-and-closures">Holidays & closures</Link></div></div>
      <section className="panel salon-profile-form-panel">
        <div className="detail-banner"><div className="avatar avatar-large">BS</div><div><span className="panel-kicker">SALON BUSINESS PROFILE</span><h2>Brandish Salon</h2><p>Business settings · Demonstration record</p></div><span className="status-pill status-good"><span /> Active</span></div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <label className="form-field"><span>Salon name <b>*</b></span><input defaultValue="Brandish Salon" required /></label>
            <label className="form-field"><span>Phone number <b>*</b></span><input type="tel" defaultValue="+92 300 123 4567" required /></label>
            <label className="form-field"><span>Email address</span><input type="email" defaultValue="hello@brandishsalon.com" /></label>
            <label className="form-field"><span>City</span><input defaultValue="Lahore" /></label>
            <label className="form-field"><span>Address</span><input defaultValue="Gulberg III" /></label>
            <label className="form-field"><span>Business timezone <b>*</b></span><select defaultValue="Asia/Karachi" required><option value="Asia/Karachi">Asia/Karachi (UTC+05:00)</option><option value="Asia/Dubai">Asia/Dubai (UTC+04:00)</option><option value="UTC">UTC</option></select><small>Used for booking, attendance, daily closing and reports. Not a shift-time setting.</small></label>
          </div>
          <div className="form-footer"><span>Timezone changes may affect business-date reporting.</span><div><button className="button button-primary" type="submit">Save salon profile</button></div></div>
        </form>
      </section>
      {notice && <div className="toast" role="status"><Check size={17} />{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}

export default SalonProfile;
