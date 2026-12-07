import React from "react";
import { Link, useNavigate } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { useFinanceData, useFinanceSave } from "./financeApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";


export default function OpeningFloatFormPage() {
  const navigate = useNavigate();
  const options = useFinanceData("/expenses/form-options");
  const { save, pending } = useFinanceSave();

  function submit(event) {
    event.preventDefault();
    save("post", "/daily-closings/opening-float", Object.fromEntries(new FormData(event.currentTarget)),
      "Opening float saved.", () => navigate("/finance-and-reports/daily-closing"));
  }

  return (
    <div className="fd-dashboard fd-workflow-page finance-page">
      <FrontDeskHeader title="Set opening float">
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>
      <Link className="fd-back-link" to="/finance-and-reports/daily-closing"><SalonIcon name="back" />Back to daily closing</Link>
      <SettingsLoad compact result={options} />
      {options.data && <form className="fd-card fd-page-panel fd-form-panel finance-form-panel" onSubmit={submit} autoComplete="off">
        <h2 className="fd-section-title">Opening float details</h2>
        <div className="fd-form-grid">
          <div className="fd-field">
            <label htmlFor="opening-business-date">Business date <span className="fd-required">*</span></label>
            <input className="fd-input" id="opening-business-date" name="business_date" type="date" required max={options.data.business_date} defaultValue={options.data.business_date} />
          </div>
          <div className="fd-field floating-field">
            <label htmlFor="opening-cash">Opening cash <span className="fd-required">*</span></label>
            <div className="finance-currency-input">
              <span>{options.data.currency}</span>
              <input className="fd-input" id="opening-cash" name="opening_cash" type="number" min="0" step="0.01"
                required placeholder=" " />
            </div>
          </div>
        </div>
        <div className="fd-form-actions">
          <Link className="fd-control" to="/finance-and-reports/daily-closing">Cancel</Link>
          <button className="fd-control fd-primary" type="submit" disabled={pending}>Save opening float</button>
        </div>
      </form>}
    </div>
  );
}
