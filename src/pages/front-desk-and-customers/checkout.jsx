import DetailTable from "../../components/DetailTable.jsx";
import { useFrontDeskData, useFrontDeskSave } from "./frontDeskApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import { confirmAction } from "../../components/feedback.js";
import React, { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";

export default function CheckoutPage() {
  const [params] = useSearchParams();
  const ticket = params.get("ticket");
  const navigate = useNavigate();
  const preview = useFrontDeskData(ticket ? `/tickets/${ticket}/checkout` : null);
  const detail = useFrontDeskData(ticket ? `/tickets/${ticket}` : null);
  const paymentKey = useMemo(() => crypto.randomUUID(), [ticket]);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [reference, setReference] = useState("");
  const { save, pending } = useFrontDeskSave();
  const ticketPath = `/front-desk-and-customers/service-ticket-and-checkout${ticket ? `?ticket=${ticket}` : ""}`;

  async function submit(event) {
    event.preventDefault();
    if (!await confirmAction({ title: "Confirm payment?", confirmLabel: "Confirm payment" })) return;
    await save("post", `/tickets/${ticket}/checkout`, {
      payment_method: paymentMethod, ...(paymentMethod === "bank_transfer" ? { reference: reference.trim() } : {}),
    }, "Payment received.", () => navigate(ticketPath), { "Idempotency-Key": paymentKey });
  }
  return (
    <div className="fd-dashboard fd-workflow-page">
      <FrontDeskHeader title="Checkout" />
      <Link className="fd-back-link" to={ticketPath}>
        <SalonIcon name="back" />
        Back to service ticket
      </Link>
      <SettingsLoad compact result={preview} />
      <SettingsLoad compact result={detail} />
      {!ticket && <p>Select a ticket to check out.</p>}
      {preview.data && detail.data && <form className="fd-checkout-grid" autoComplete="off" onSubmit={submit}>
        <div className="fd-form-stack">
          <section className="fd-card fd-page-panel">
            <header className="fd-card-heading"><h2>Service ticket</h2></header>
            <div className="fd-form-grid">
              <div className="fd-field floating-field">
                <label htmlFor="ticket-number">Ticket number</label>
                <input className="fd-input" id="ticket-number" name="ticketNumber" type="text" value={ticket} readOnly placeholder=" " />
              </div>
              <div className="fd-field floating-field">
                <label htmlFor="ticket-date">Ticket date</label>
                <input className="fd-input" id="ticket-date" name="ticketDate" type="text" value={detail.data.visit.business_date} readOnly placeholder=" " />
              </div>
            </div>
          </section>
          <section className="fd-card fd-page-panel">
            <header className="fd-card-heading"><h2>Client & ticket details</h2></header>
            <div className="fd-form-grid">
              <div className="fd-field floating-field">
                <label htmlFor="ticket-customer">Customer</label>
                <input className="fd-input" id="ticket-customer" name="customer" type="text" value={detail.data.visit.customer_name} readOnly placeholder=" " />
              </div>
              <div className="fd-field floating-field">
                <label htmlFor="ticket-staff">Served by</label>
                <input className="fd-input" id="ticket-staff" name="staff" type="text" value={detail.data.visit.employee_name ?? ""} readOnly placeholder=" " />
              </div>
            </div>
          </section>
          <section className="fd-card fd-page-panel">
            <header className="fd-card-heading"><h2>Services</h2></header>
            <DetailTable title="Services" className="table align-middle mb-0 fd-table fd-workflow-table">
                <thead><tr><th scope="col">#</th><th scope="col">Service</th><th scope="col">Duration</th><th scope="col">Price</th></tr></thead>
                <tbody>{preview.data.items.map((item, index) => <tr key={item.id}>
                  <td>{index + 1}</td><td>{item.name} × {item.quantity}</td><td>{item.duration_minutes} min</td>
                  <td>{preview.data.currency} {(Number(item.unit_price) * item.quantity).toFixed(2)}</td>
                </tr>)}</tbody>
              </DetailTable>
          </section>
        </div>
        <div className="fd-form-stack">
          <section className="fd-card fd-page-panel">
            <header className="fd-card-heading"><h2>Invoice total</h2></header>
            <div className="fd-invoice-total"><span>Total ({preview.data.currency})</span><strong>{preview.data.currency} {preview.data.total}</strong></div>
          </section>
          <fieldset className="fd-payment-options" data-export-omit>
            <legend>Payment method <span className="fd-required">*</span></legend>
            <label className={`fd-payment-choice${paymentMethod === "cash" ? " is-selected" : ""}`} htmlFor="payment-cash">
              <input id="payment-cash" type="radio" name="payment_method" value="cash" checked={paymentMethod === "cash"} onChange={() => setPaymentMethod("cash")} />
              Cash
            </label>
            <label className={`fd-payment-choice${paymentMethod === "bank_transfer" ? " is-selected" : ""}`} htmlFor="payment-bank">
              <input id="payment-bank" type="radio" name="payment_method" value="bank_transfer" checked={paymentMethod === "bank_transfer"} onChange={() => setPaymentMethod("bank_transfer")} />
              Bank transfer
            </label>
          </fieldset>
          {paymentMethod !== "cash" && (
            <div className="fd-field floating-field" data-export-omit>
              <label htmlFor="payment-reference">Reference <span className="fd-required">*</span></label>
              <input className="fd-input" id="payment-reference" name="reference" type="text" placeholder=" "
                value={reference} onChange={(event) => setReference(event.target.value)} required />
            </div>
          )}
          <div className="fd-form-actions">
            <Link className="fd-control" to={ticketPath}>Cancel</Link>
            <button className="fd-control fd-primary" type="submit" disabled={pending || detail.data.invoice || !preview.data.items.length}>Confirm payment</button>
          </div>
        </div>
      </form>}
    </div>
  );
}
