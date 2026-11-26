import "../../styles/pages/front-desk-and-customers/checkout-form.css";
import "../../styles/pages/front-desk-and-customers/service-ticket-and-checkout.css";
import React, { useState } from "react";
import { Check, Ticket, X } from "lucide-react";
import { useLocation } from "react-router-dom";
import { frontDeskTickets } from "../../data/front-desk-tickets.js";

export const route = "/front-desk-and-customers/checkout-form";
export const category = "Front Desk & Customers";
export const title = "Checkout Form";

function CheckoutForm() {
  const location = useLocation();
  const [selectedId, setSelectedId] = useState(location.state?.ticketId || frontDeskTickets[0].id);
  const [notice, setNotice] = useState("");
  const selectedTicket = frontDeskTickets.find((ticket) => ticket.id === selectedId) || frontDeskTickets[0];
  const totalDue = selectedTicket.lines.reduce((total, line) => total + line.price * line.quantity, 0);

  function submit(event) {
    event.preventDefault();
    setNotice("Preview only. No payment or receipt was created.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Select the customer ticket to collect its full outstanding balance.</p></div></div>
      <section className="panel active-ticket-selector checkout-ticket-selector">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">UNPAID VISITS</span><h2>Choose a customer</h2></div><span className="ticket-count">{frontDeskTickets.length} tickets</span></div>
        <div className="active-ticket-list">{frontDeskTickets.map((ticket) => {
          const due = ticket.lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
          return <button className={`active-ticket-option ${selectedId === ticket.id ? "active-ticket-option-selected" : ""}`} type="button" key={ticket.id} onClick={() => setSelectedId(ticket.id)}>
            <span className="active-ticket-option-icon"><Ticket size={16} /></span><span className="active-ticket-option-copy"><strong>{ticket.customer}</strong><small>{ticket.id} · {ticket.chair}</small></span><span className="active-ticket-option-total">PKR {due.toLocaleString()}</span>
          </button>;
        })}</div>
      </section>
      <div className="ticket-layout">
        <section className="panel ticket-main">
          <div className="ticket-customer"><div className="avatar avatar-large">{selectedTicket.customer.split(" ").map((part) => part[0]).slice(0, 2).join("")}</div><div><span className="panel-kicker">TICKET {selectedTicket.id} · {selectedTicket.chair.toUpperCase()}</span><h2>{selectedTicket.customer}</h2><p>Customer {selectedTicket.customerId} · Assigned employee {selectedTicket.employee}</p></div><span className="status-pill status-warning">Unpaid</span></div>
          <div className="table-wrap"><table><thead><tr><th>Line item</th><th>Type</th><th>Qty</th><th>Unit price</th><th>Total</th></tr></thead><tbody>
            {selectedTicket.lines.map((line) => <tr key={line.name}><td>{line.name}</td><td>{line.type}</td><td>{line.quantity}</td><td>PKR {line.price.toLocaleString()}</td><td>PKR {(line.price * line.quantity).toLocaleString()}</td></tr>)}
          </tbody></table></div>
        </section>
        <section className="panel checkout-summary">
          <div className="panel-heading"><span className="panel-kicker">SETTLEMENT</span><h2>Payment details</h2><p>Partial payments and discount rows are not supported.</p></div>
          <div className="checkout-total-row checkout-due"><span>Full amount due</span><strong>PKR {totalDue.toLocaleString()}</strong></div>
          <form onSubmit={submit}>
            <label className="form-field"><span>Payment method <b>*</b></span><select required defaultValue=""><option value="" disabled>Select payment method</option><option>Cash</option><option>Card</option><option>Bank transfer</option></select></label>
            <label className="form-field checkout-amount"><span>Amount received</span><input value={`PKR ${totalDue.toLocaleString()} · exact full balance`} readOnly aria-readonly="true" /></label>
            <button className="button button-primary checkout-submit" type="submit"><Check size={16} /> Confirm full payment</button>
          </form>
          <p className="checkout-guard">A successful settlement closes the ticket and releases the chair. A retry must not create a duplicate payment.</p>
        </section>
      </div>
      {notice && <div className="toast" role="status"><Check size={17} />{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}

export default CheckoutForm;
