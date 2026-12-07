import React from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { useFrontDeskData, useFrontDeskSave } from "./frontDeskApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";


export default function AddCustomerPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const customerId = searchParams.get("customer");
  const result = useFrontDeskData(customerId ? `/customers/${customerId}` : null);
  const editingCustomer = result.data;
  const { save, pending } = useFrontDeskSave();

  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    await save(customerId ? "patch" : "post", customerId ? `/customers/${customerId}` : "/customers",
      fields, customerId ? "Customer updated." : "Customer added.",
      () => navigate("/front-desk-and-customers/customer-directory"));
  }

  return (
    <div className="fd-dashboard fd-workflow-page">
      <FrontDeskHeader title={customerId ? "Update customer" : "Add customer"} />
      <Link className="fd-back-link" to="/front-desk-and-customers/customer-directory">
        <SalonIcon name="back" />
        Back to customers
      </Link>
      <SettingsLoad compact result={result} />
      {(!customerId || editingCustomer) && <form key={customerId ?? "new"} autoComplete="off" className="fd-card fd-page-panel fd-form-panel" onSubmit={submit}>
        <h2 className="fd-section-title">Customer details</h2>
        <div className="fd-form-grid">
          <div className="fd-field floating-field">
            <label htmlFor="customer-name">Full name <span className="fd-required">*</span></label>
            <input className="fd-input" id="customer-name" name="full_name" type="text" maxLength={120}
              required defaultValue={editingCustomer?.full_name} placeholder=" " />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="customer-mobile">Mobile <span className="fd-required">*</span></label>
            <input className="fd-input" id="customer-mobile" name="mobile" type="tel" maxLength={30}
              required defaultValue={editingCustomer?.mobile} placeholder=" " />
          </div>
          <div className="fd-field floating-field si-floating-select is-filled">
            <label htmlFor="customer-gender">Gender (optional)</label>
            <select className="fd-input" id="customer-gender" name="gender" defaultValue={editingCustomer?.gender ?? ""}>
              <option value="">Not specified</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="prefer-not-to-say">Prefer not to say</option>
            </select>
          </div>
          <div className="fd-field fd-customer-notes floating-field">
            <label htmlFor="customer-notes">Notes (optional)</label>
            <textarea className="fd-input fd-textarea" id="customer-notes" name="notes" maxLength={2000} defaultValue={editingCustomer?.notes}
              placeholder=" " />
          </div>
        </div>
        <div className="fd-form-actions">
          <button className="fd-control" type="button" onClick={() => navigate("/front-desk-and-customers/customer-directory")}>Cancel</button>
          <button className="fd-control fd-primary" type="submit" disabled={pending}>{customerId ? "Update customer" : "Save customer"}</button>
        </div>
      </form>}
    </div>
  );
}
