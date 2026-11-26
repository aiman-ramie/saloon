import "../../styles/pages/front-desk-and-customers/service-ticket-and-checkout.css";
import React, { useState } from "react";
import { Check, Ticket, X } from "lucide-react";
import { useLocation } from "react-router-dom";
import { frontDeskTickets } from "../../data/front-desk-tickets.js";

export const route = "/front-desk-and-customers/service-ticket-and-checkout";
export const category = "Front Desk & Customers";
export const title = "Service Ticket and Checkout";

function ServiceTicketAndCheckout() {
  const location = useLocation();
  const tickets = frontDeskTickets;
  const [selectedId, setSelectedId] = useState(location.state?.ticketId || frontDeskTickets[0].id);
  const [notice, setNotice] = useState("");
  const selectedTicket = tickets.find((ticket) => ticket.id === selectedId) || tickets[0];
  const serviceTotal = selectedTicket.lines.filter((line) => line.type === "Service").reduce((total, line) => total + line.price * line.quantity, 0);
  const retailTotal = selectedTicket.lines.filter((line) => line.type === "Retail product").reduce((total, line) => total + line.price * line.quantity, 0);
  const totalDue = serviceTotal + retailTotal;

  function submit(event) {
    event.preventDefault();
    setNotice("Preview only. No payment, invoice, or stock movement was recorded.");
  }

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>Active Service Ticket & Checkout</h1><p>Select a customer ticket to review its service and retail charges.</p></div><span className="status-pill status-warning"><span />Unpaid ticket</span></div>
      <section className="panel active-ticket-selector">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">ACTIVE VISITS</span><h2>Choose a customer ticket</h2></div><span className="ticket-count">{tickets.length} tickets</span></div>
        <div className="active-ticket-list">{tickets.map((ticket) => {
          const due = ticket.lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
          return <button className={`active-ticket-option ${selectedId === ticket.id ? "active-ticket-option-selected" : ""}`} type="button" key={ticket.id} onClick={() => setSelectedId(ticket.id)}>
            <span className="active-ticket-option-icon"><Ticket size={16} /></span><span className="active-ticket-option-copy"><strong>{ticket.customer}</strong><small>{ticket.id} · {ticket.chair} · {ticket.employee}</small></span><span className="active-ticket-option-total">PKR {due.toLocaleString()}</span>
          </button>;
        })}</div>
      </section>
      <div className="ticket-layout">
        <section className="panel ticket-main">
          <div className="ticket-customer"><div className="avatar avatar-large">{selectedTicket.customer.split(" ").map((part) => part[0]).slice(0, 2).join("")}</div><div><span className="panel-kicker">TICKET {selectedTicket.id} · {selectedTicket.chair.toUpperCase()}</span><h2>{selectedTicket.customer}</h2><p>Customer {selectedTicket.customerId} · Assigned employee {selectedTicket.employee}</p></div><span className="status-pill status-neutral">In service</span></div>
          <div className="panel-heading"><span className="panel-kicker">ITEMIZED CHARGES</span><h2>Services and retail items</h2><p>Each charge remains visible; prices are snapshots for this demonstration ticket.</p></div>
          <div className="table-wrap"><table><thead><tr>{["Line item","Assigned staff","Qty","Unit price","Line total"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>
            {selectedTicket.lines.map((line) => <tr key={line.name}><td><strong>{line.name}</strong><br /><small>{line.type}</small></td><td>{line.staff}</td><td>{line.quantity}</td><td>PKR {line.price.toLocaleString()}</td><td>PKR {(line.price * line.quantity).toLocaleString()}</td></tr>)}
          </tbody></table></div>
          <div className="ticket-actions"><button className="button button-outline" type="button" onClick={() => setNotice("Ticket editing is unavailable in this read-only prototype.")}>Add service</button><button className="button button-outline" type="button" onClick={() => setNotice("Ticket editing is unavailable in this read-only prototype.")}>Add retail item</button><button className="button button-outline" type="button" onClick={() => setNotice("Service completion is not persisted in this prototype.")}>Mark service complete</button></div>
        </section>
        <aside className="panel checkout-summary">
          <div className="panel-heading"><span className="panel-kicker">FULL SETTLEMENT ONLY</span><h2>Checkout summary</h2><p>Partial payment and discounts are not available.</p></div>
          <div className="checkout-total-row"><span>Services</span><strong>PKR {serviceTotal.toLocaleString()}</strong></div>
          <div className="checkout-total-row"><span>Retail items</span><strong>PKR {retailTotal.toLocaleString()}</strong></div>
          <div className="checkout-total-row checkout-due"><span>Total due</span><strong>PKR {totalDue.toLocaleString()}</strong></div>
          <form onSubmit={submit}>
            <label className="form-field"><span>Payment method <b>*</b></span><select required defaultValue=""><option value="" disabled>Select payment method</option><option>Cash</option><option>Card</option><option>Bank transfer</option></select></label>
            <label className="form-field checkout-amount"><span>Amount to collect</span><input value={`PKR ${totalDue.toLocaleString()} · full balance`} readOnly aria-readonly="true" /></label>
            <button className="button button-primary checkout-submit" type="submit"><Check size={16} /> Collect full payment</button>
          </form>
          <p className="checkout-guard">Chair release and ticket completion happen only after confirmed full settlement.</p>
        </aside>
      </div>
      {notice && <div className="toast" role="status"><Check size={17} />{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}

export default ServiceTicketAndCheckout;
