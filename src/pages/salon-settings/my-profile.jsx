import "../../styles/pages/salon-settings/my-profile.css";
import React, { useState } from "react";
import { Check, X } from "lucide-react";

export const route = "/salon-settings/my-profile";
export const category = "Salon Settings";
export const title = "My Profile";

function MyProfile() {
  const [notice, setNotice] = useState("");

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>Salon Admin My Profile</h1><p>Update your own account details separately from Salon Profile business settings.</p></div></div>
      <section className="panel my-profile-panel">
        <div className="detail-banner"><div className="avatar avatar-large">AK</div><div><span className="panel-kicker">AUTHENTICATED ACCOUNT</span><h2>Ayesha Khan</h2><p>Salon administrator · Demonstration account</p></div><span className="status-pill status-good"><span /> Active</span></div>
        <form onSubmit={(event) => { event.preventDefault(); setNotice("Preview only. Account profile changes were not saved."); }}>
          <div className="panel-heading"><span className="panel-kicker">PERSONAL INFORMATION</span><h2>Profile details</h2></div>
          <div className="form-grid">
            <label className="form-field"><span>Name <b>*</b></span><input defaultValue="Ayesha Khan" required /></label>
            <label className="form-field"><span>Phone <b>*</b></span><input type="tel" defaultValue="+92 300 1234567" required /></label>
          </div>
          <div className="form-footer"><span>Only your own authenticated Salon Admin account can be changed here.</span><div><button className="button button-primary" type="submit">Save profile</button></div></div>
        </form>
        <form className="password-change-form" onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          if (formData.get("newPassword") !== formData.get("confirmPassword")) {
            setNotice("New password and confirmation must match.");
            return;
          }
          setNotice("Preview only. Password was not changed.");
        }}>
          <div className="panel-heading"><span className="panel-kicker">SECURITY</span><h2>Change password</h2><p>Current password is required; new password and confirmation must match when validated by the server.</p></div>
          <div className="form-grid">
            <label className="form-field"><span>Current password <b>*</b></span><input name="currentPassword" type="password" autoComplete="current-password" required /></label>
            <label className="form-field"><span>New password <b>*</b></span><input name="newPassword" type="password" autoComplete="new-password" minLength="8" required /></label>
            <label className="form-field"><span>Confirm new password <b>*</b></span><input name="confirmPassword" type="password" autoComplete="new-password" minLength="8" required /></label>
          </div>
          <div className="form-footer"><span>Passwords are never displayed or returned to the page.</span><div><button className="button button-outline" type="reset">Clear fields</button><button className="button button-primary" type="submit">Change password</button></div></div>
        </form>
      </section>
      {notice && <div className="toast" role="status"><Check size={17} />{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}

export default MyProfile;
