import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { setSession, useSession } from "../auth/session";
import { settingsLogo, useSettingsData, useSettingsSave } from "./settingsApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";

const maxFileSize = 2 * 1024 * 1024;

export default function SalonLogoUploadFormPage() {
  const result = useSettingsData("/salon/profile");
  if (!result.data) return <SettingsLoad result={result} />;
  return <LogoForm initial={result.data} />;
}

function LogoForm({ initial }) {
  const session = useSession();
  const [profile, setProfile] = useState(initial);
  const { save, pending } = useSettingsSave();
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const initials = profile.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const currentLogo = settingsLogo(profile.logo_path);

  useEffect(() => {
    if (!file) { setPreviewUrl(""); return; }
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  function chooseFile(event) {
    const selectedFile = event.target.files[0] || null;
    setErrorMessage("");
    if (selectedFile && selectedFile.size > maxFileSize) {
      setFile(null);
      setErrorMessage("The selected image is larger than 2 MB.");
      return;
    }
    setFile(selectedFile);
  }

  function submit(event) {
    event.preventDefault();
    if (!file) {
      setErrorMessage("Select a PNG, JPEG, or WebP image before uploading.");
      return;
    }
    const form = event.currentTarget;
    void save("post", "/salon/profile/logo", new FormData(form), "Salon logo uploaded.", (data) => {
      setProfile((value) => ({ ...value, ...data }));
      if (session?.salon_brand) {
        setSession({ ...session, salon_brand: { ...session.salon_brand, logo_path: data.logo_path } });
      }
      setFile(null);
      form.reset();
    });
  }

  return (
    <div className="fd-dashboard fd-workflow-page settings-page">
      <FrontDeskHeader title="Upload salon logo">
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>
      <Link className="fd-back-link" to="/salon-settings/salon-profile"><SalonIcon name="back" />Back to salon profile</Link>
      <form className="fd-card fd-page-panel fd-form-panel settings-form-panel" onSubmit={submit}>
        <h2 className="fd-section-title">Salon logo</h2>
        <div className="settings-logo-layout">
          <section className="settings-current-logo" aria-labelledby="current-logo-title">
            <h3 id="current-logo-title">Salon logo</h3>
            <p>This is your current salon logo, shown across the system.</p>
            <div className="settings-logo-preview">
              {previewUrl || currentLogo ? <img src={previewUrl || currentLogo} alt="Salon logo preview" /> : initials}
            </div>
          </section>
          <section className="settings-upload-fields" aria-labelledby="upload-logo-title">
            <h3 id="upload-logo-title">Upload new logo</h3>
            <p>Select an image file to update your salon logo.</p>
            <div className="fd-field">
              <label htmlFor="salon-logo-file">Select image file <span className="fd-required">*</span></label>
              <input className="fd-input" id="salon-logo-file" name="logo" type="file" accept="image/png,image/jpeg,image/webp" required onChange={chooseFile} />
            </div>
            <p className="settings-file-help">Supported formats: PNG, JPEG, WebP. Max file size: 2 MB.</p>
            {file && (
              <div className="settings-selected-file">
                <SalonIcon name="receipt" />
                <div><strong>Selected file</strong><span>{`${file.name} (${Math.ceil(file.size / 1024)} KB)`}</span></div>
              </div>
            )}
          </section>
        </div>
        {errorMessage && <p className="fd-form-error" role="alert">{errorMessage}</p>}
        <div className="fd-form-actions">
          <Link className="fd-control" to="/salon-settings/salon-profile">Cancel</Link>
          <button className="fd-control fd-primary" type="submit" disabled={pending}>Upload logo</button>
        </div>
      </form>
    </div>
  );
}
