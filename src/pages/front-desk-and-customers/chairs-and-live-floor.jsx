import "../../styles/pages/front-desk-and-customers/chairs-and-live-floor.css";
import React, { useMemo, useState } from "react";
import { Search, Scissors } from "lucide-react";
import { Link } from "react-router-dom";

export const route = "/front-desk-and-customers/chairs-and-live-floor";
export const category = "Front Desk & Customers";
export const title = "Chairs and Live Floor";

function ChairsAndLiveFloor() {
  const [search, setSearch] = useState("");
  const chairs = [
    { name: "Chair 01", status: "Free", customer: "", service: "", staff: "" },
    { name: "Chair 02", status: "In service", customer: "Bilal Ahmed", service: "Haircut", staff: "Rafiq Ahmad", ticketId: "TK-1048" },
    { name: "Chair 03", status: "In service", customer: "Sara Malik", service: "Hair color", staff: "Ayesha Khan", ticketId: "TK-1049" },
    { name: "Chair 04", status: "Booked", customer: "Ayesha Khan", service: "Facial · 10:30 AM", staff: "Mitu Islam", bookingId: "BK-1024" },
    { name: "Chair 05", status: "In service", customer: "Hina Abbas", service: "Manicure", staff: "Sara Noor", ticketId: "TK-1050" },
    { name: "Chair 06", status: "Maintenance", customer: "", service: "", staff: "" },
    { name: "Chair 07", status: "Free", customer: "", service: "", staff: "" },
    { name: "Chair 08", status: "Free", customer: "", service: "", staff: "" },
  ];
  const visibleChairs = useMemo(() => chairs.filter((chair) => Object.values(chair).join(" ").toLowerCase().includes(search.toLowerCase())), [chairs, search]);
  const summary = [["Total chairs","8","Salon floor"],["Free chairs","3","Available, active and unoccupied"],["In service","3","Active tickets"],["Booked","1","Upcoming appointment"]];

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Live occupancy and active-ticket state for each salon chair.</p></div></div>
      <section className="stats-grid floor-stats">{summary.map(([label, value, note], index) => <article className="stat-card" key={label}><div className={`stat-icon stat-icon-${index % 3}`} /><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div></article>)}</section>
      <section className="panel floor-panel">
        <div className="panel-heading panel-heading-row"><div><span className="panel-kicker">CHAIR STATE</span><h2>Live salon floor</h2><p>Free Chairs counts match active, available, unoccupied chair tiles. Chairs release only after successful full checkout.</p></div><span className="live-tag"><span /> Current floor</span></div>
        <div className="table-toolbar"><label className="input-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search chair, customer or service" /></label></div>
        <div className="floor-chair-grid">{visibleChairs.map((chair) => {
          const target = chair.status === "In service" ? "/front-desk-and-customers/service-ticket-and-checkout" : chair.status === "Booked" ? "/front-desk-and-customers/appointment-actions" : "/front-desk-and-customers/walk-in-and-visit-check-in";
          const Card = chair.status === "Maintenance" ? "article" : Link;
          const cardState = chair.ticketId ? { ticketId: chair.ticketId } : chair.bookingId ? { bookingId: chair.bookingId } : undefined;
          const cardProps = chair.status === "Maintenance" ? {} : { to: target, state: cardState };
          return <Card className={`floor-chair floor-chair-${chair.status.toLowerCase().replace(" ", "-")}`} key={chair.name} {...cardProps}>
            <div className="floor-chair-top"><span className="chair-symbol"><Scissors size={17} /></span><span className={`status-pill ${chair.status === "Free" ? "status-good" : chair.status === "In service" ? "status-neutral" : chair.status === "Booked" ? "status-warning" : "status-danger"}`}><span />{chair.status}</span></div>
            <strong>{chair.name}</strong>
            {chair.customer ? <><span className="floor-chair-customer">{chair.customer}</span><small>{chair.service} · {chair.staff}</small></> : <small>{chair.status === "Free" ? "Available for visit" : "Unavailable for assignment"}</small>}
            <span className="floor-chair-action">{chair.status === "In service" ? "Open ticket" : chair.status === "Booked" ? "View booking" : chair.status === "Free" ? "Check in visitor" : "Unavailable"}</span>
          </Card>;
        })}</div>
        {visibleChairs.length === 0 && <p className="empty-state">No chairs match your search.</p>}
      </section>
    </>
  );
}

export default ChairsAndLiveFloor;
