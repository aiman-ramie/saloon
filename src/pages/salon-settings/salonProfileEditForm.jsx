import salonOSWordmark from "../../assets/images/salonos-wordmark.png";
import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { setSession, useSession } from "../auth/session";
import { showToast } from "../../components/feedback.js";
import { settingsLogo, useSettingsData, useSettingsSave } from "./settingsApi";
import SalonLocalTime from "./SalonLocalTime.jsx";
import SettingsLoad from "../../components/SettingsLoad.jsx";

export default function SalonProfileEditFormPage() {
  const result = useSettingsData("/salon/profile", { include_timezones: 1 });
  if (!result.data) return <SettingsLoad result={result} />;
  return <ProfileForm initial={result.data} />;
}

function ProfileForm({ initial }) {
  const session = useSession();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(initial);
  const [preview, setPreview] = useState("");
  const fileInput = useRef(null);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const { save, pending } = useSettingsSave();

  function updateField(event) {
    const { name, value } = event.target;
    setProfile((currentProfile) => ({ ...currentProfile, [name]: value }));
  }

  function selectLogo(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) {
      event.target.value = "";
      setPreview("");
      showToast("Choose a PNG, JPEG, or WebP image up to 2 MB.", "error");
      return;
    }
    setPreview(URL.createObjectURL(file));
  }

  function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const replacingLogo = Boolean(fileInput.current.files.length);
    if (replacingLogo) fields.set("_method", "PATCH");
    else fields.delete("logo");

    void save(replacingLogo ? "post" : "patch", "/salon/profile",
      replacingLogo ? fields : Object.fromEntries(fields), "Profile saved.",
      (data) => {
        if (session?.salon_brand) {
          setSession({ ...session, salon_brand: { ...session.salon_brand, logo_path: data.logo_path, timezone: data.timezone } });
        }
        navigate("/salon-settings/salon-profile", { replace: true });
      });
  }

  return (
    <div className="fd-dashboard fd-workflow-page settings-page">
      <FrontDeskHeader title="Edit salon profile">
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>
      <Link className="fd-back-link" to="/salon-settings/salon-profile"><SalonIcon name="back" />Back to Salon Profile</Link>
      <form className="fd-card fd-page-panel fd-form-panel settings-form-panel" onSubmit={submit}>
        <h2 className="fd-section-title">Salon details</h2>
        <div className="settings-profile-logo-field">
          <input ref={fileInput} className="visually-hidden" id="salon-profile-logo" name="logo" type="file"
            accept="image/png,image/jpeg,image/webp" onChange={selectLogo} disabled={pending} />
          <label className="settings-logo-preview settings-profile-logo-picker" htmlFor="salon-profile-logo">
            <img src={preview || settingsLogo(profile.logo_path) || salonOSWordmark}
              alt={preview ? "Selected logo preview" : profile.logo_path ? "Current salon logo" : "SalonOS logo"} />
            <span className="visually-hidden">Choose salon logo</span>
          </label>
          <small className="text-body-secondary">Click the image to choose a logo. PNG, JPEG or WebP, up to 2 MB.</small>
        </div>
        <div className="fd-form-grid">
          <div className="fd-field floating-field">
            <label htmlFor="settings-salon-name">Salon name</label>
            <input className="fd-input" id="settings-salon-name" type="text" readOnly value={profile.name} placeholder=" " />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="settings-salon-phone">Phone number</label>
            <input className="fd-input" id="settings-salon-phone" type="tel" readOnly value={profile.phone ?? ""} placeholder=" " />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="settings-salon-address">Address <span className="fd-required">*</span></label>
            <input className="fd-input" id="settings-salon-address" name="address" type="text" required value={profile.address ?? ""}
              onChange={updateField} placeholder=" " />
          </div>
          <div className="fd-field floating-field si-floating-select">
            <label htmlFor="settings-salon-timezone">Timezone <span className="fd-required">*</span></label>
            <select className="fd-input" id="settings-salon-timezone" name="timezone" required value={profile.timezone ?? ""}
              onChange={updateField}>
              <option value="" hidden></option>
              {profile.timezone && !profile.timezones.includes(profile.timezone) && <option>{profile.timezone}</option>}
              {profile.timezones.map((zone) => <option key={zone} value={zone}>{zone.replaceAll("_", " ")}</option>)}
            </select>
            <SalonLocalTime timezone={profile.timezone} />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="settings-salon-city">City</label>
            <input className="fd-input" id="settings-salon-city" name="city" placeholder=" " maxLength={120} value={profile.city ?? ""} onChange={updateField} />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="settings-salon-country">Country</label>
            <input className="fd-input" id="settings-salon-country" name="country" placeholder=" " maxLength={120} value={profile.country ?? ""} onChange={updateField} />
          </div>
        </div>
        <div className="fd-form-actions">
          <Link className="fd-control" to="/salon-settings/salon-profile">Cancel</Link>
          <button className="fd-control fd-primary" type="submit" disabled={pending}>Save changes</button>
        </div>
      </form>
    </div>
  );
}
