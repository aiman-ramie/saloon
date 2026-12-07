import React from "react";
import { Link, useParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { formatFinanceDate, formatFinanceTimestamp, formatMoney, formatCashMovement } from "./financeAndReportsData.js";
import { useFinanceData } from "./financeApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";


export default function PreviousCloseDetailPage() {
  const { closingId } = useParams();
  const result = useFinanceData(`/daily-closings/${closingId}`);
  const closing = result.data;
  const money = (amount, decimals) => formatMoney(amount, closing?.currency, decimals);
  const movement = (amount, direction) => formatCashMovement(amount, closing?.currency, direction);

  return (
    <div className="fd-dashboard fd-workflow-page finance-page">
      <FrontDeskHeader title="Closing details" exportReady={Boolean(closing)}>
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>
      <Link className="fd-back-link" to="/finance-and-reports/daily-closing"><SalonIcon name="back" />Back to Daily Closing</Link>
      <SettingsLoad compact result={result} />
      {closing && (
        <section className="fd-card fd-page-panel finance-detail-panel" aria-labelledby="closing-details-title">
          <h2 className="fd-section-title" id="closing-details-title">Daily Closing Details</h2>
          <div className="finance-detail-grid">
            <div className="finance-detail-field"><strong>Business date</strong><span>{formatFinanceDate(closing.business_date, { weekday: "short", day: "2-digit", month: "short", year: "numeric" })}</span></div>
            <div className="finance-detail-field"><strong>Status</strong><span>{"Finalized"}</span></div>
            <div className="finance-detail-field"><strong>Opening cash</strong><span>{money(closing.opening_cash, 2)}</span></div>
            <div className="finance-detail-field"><strong>Expected cash</strong><span>{money(closing.expected_cash, 2)}</span></div>
            <div className="finance-detail-field"><strong>Cash payments</strong><span>{movement(closing.cash_payments, 1)}</span></div>
            <div className="finance-detail-field"><strong>Counted cash</strong><span>{money(closing.counted_cash, 2)}</span></div>
            <div className="finance-detail-field"><strong>Cash refunds</strong><span>{movement(closing.cash_refunds, -1)}</span></div>
            <div className="finance-detail-field"><strong>Variance</strong><span>{movement(closing.variance, 1)}</span></div>
            <div className="finance-detail-field"><strong>Cash expenses</strong><span>{movement(closing.cash_expenses, -1)}</span></div>
            <div className="finance-detail-field"><strong>Cash salary payments</strong><span>{movement(closing.cash_salary_payments, -1)}</span></div>
            <div className="finance-detail-field"><strong>Closed by</strong><span>{closing.actor ?? "—"}</span></div>
            <div className="finance-detail-field finance-field-full"><strong>Closing notes</strong><span>{closing.closing_notes || "No notes recorded."}</span></div>
            <div className="finance-detail-field"><strong>Closed at</strong><span>{formatFinanceTimestamp(closing.created_at)}</span></div>
          </div>
        </section>
      )}
    </div>
  );
}
