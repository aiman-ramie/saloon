import React, { useState } from "react";
import { confirmAction, showToast } from "../../components/feedback.js";
import { apiError, updatePlatform } from "./platformApi";

export default function ChangeOwnerPassword({ salonId }) {
  const [pending, setPending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;

    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    if (fields.password.length < 8 || new TextEncoder().encode(fields.password).length > 72) {
      showToast("Use at least 8 characters and at most 72 bytes.", "error");
      return;
    }
    if (fields.password !== fields.password_confirmation) {
      showToast("The passwords must match.", "error");
      return;
    }

    setPending(true);
    try {
      const confirmed = await confirmAction({
        title: "Change salon owner password?",
        message: "The owner will need the new password the next time they sign in.",
        confirmLabel: "Change password",
      });
      if (!confirmed) return;
      await updatePlatform(`/salons/${salonId}/owner-password`, fields);
      form.reset();
      showToast("Salon owner password updated.");
    } catch (error) {
      showToast(apiError(error), "error");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="sa-history-section">
      <form onSubmit={submit} aria-label="Change owner password" autoComplete="off" noValidate>
        <div className="sa-renew-grid">
          <div className="fd-field floating-field">
            <label htmlFor="salon-new-password">New password</label>
            <input className="fd-input" id="salon-new-password" name="password" type="password" placeholder=" "
              autoComplete="new-password" required minLength={8} readOnly={pending} />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="salon-confirm-password">Confirm new password</label>
            <input className="fd-input" id="salon-confirm-password" name="password_confirmation" type="password" placeholder=" "
              autoComplete="new-password" required readOnly={pending} />
          </div>
        </div>
        <div className="fd-form-actions">
          <button className="fd-control" type="reset" disabled={pending}>Clear</button>
          <button className="fd-control fd-primary" type="submit" disabled={pending}>{pending ? "Please wait…" : "Save password"}</button>
        </div>
      </form>
    </div>
  );
}
