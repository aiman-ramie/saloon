import { TABLE_PAGE_SIZE } from "../layout/tablePagination";
import DetailTable from "../layout/DetailTable.jsx";
import { useFrontDeskData } from "./frontDeskApi";
import SettingsPagination from "../salon-settings/SettingsPagination.jsx";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../layout/FrontDeskHeader.jsx";
import SalonIcon from "../layout/SalonIcon.jsx";
import CardCarousel from "../layout/CardCarousel.jsx";

export default function LiveFloorPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const result = useFrontDeskData("/front-desk/live-floor", { page, per_page: TABLE_PAGE_SIZE, search: search.trim() });
  const chairs = (result.data ?? (result.loading ? result.previousData : undefined))?.chairs ?? [];
  const reservations = result.data?.upcoming_reservations;
  return (
    <div className="fd-dashboard fd-workflow-page">
      <FrontDeskHeader title="Chairs & Live Floor" />
      <div className="fd-live-metrics">
        <article className="fd-card fd-live-metric">
          <SalonIcon name="chair" />
          <div><span>Free</span><strong>{chairs.filter(({ live_state }) => live_state === "free").length}</strong></div>
        </article>
        <article className="fd-card fd-live-metric">
          <SalonIcon name="chair" />
          <div><span>In service</span><strong>{chairs.filter(({ live_state }) => live_state === "in_service").length}</strong></div>
        </article>
        <article className="fd-card fd-live-metric">
          <SalonIcon name="chair" />
          <div><span>Booked</span><strong>{reservations?.total ?? 0}</strong></div>
        </article>
      </div>
      <CardCarousel label="chairs" className="fd-live-chairs">
        {chairs.map((chair) => <article className="fd-card fd-live-chair" key={chair.id}>
          <header><SalonIcon name="chair" /><strong>{chair.name}</strong>
            <span className={`fd-badge fd-${chair.visit_id ? "green" : "neutral"}`}>{chair.visit_id ? "In service" : "Free"}</span></header>
          <div className="fd-chair-detail"><span><SalonIcon name="user" size={16} />Customer</span><strong>{chair.customer_name ?? "—"}</strong></div>
          <div className="fd-chair-detail"><span><SalonIcon name="phone" size={16} />Mobile</span><strong>{chair.mobile ?? "—"}</strong></div>
          <div className="fd-chair-detail"><span><SalonIcon name="box" size={16} />Services</span><strong>{chair.service_names?.join(", ") || "—"}</strong></div>
          <div className="fd-chair-detail"><span><SalonIcon name="calendar" size={16} />Start time</span><strong>{chair.started_at?.slice(11, 16) ?? "—"}</strong></div>
          <div className="fd-chair-detail"><span><SalonIcon name="clock" size={16} />Total duration</span><strong>{chair.duration_minutes == null ? "—" : `${chair.duration_minutes} min`}</strong></div>
          {chair.visit_id
            ? <Link className="fd-table-link" to={`/front-desk-and-customers/walk-in-details?visit=${chair.visit_id}`}>View details ↗</Link>
            : <p className="fd-chair-available">Available</p>}
        </article>)}
      </CardCarousel>
      <section className="fd-card fd-page-panel fd-register-panel fd-live-reservations">
        <DetailTable title="Upcoming reservations" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <header className="fd-card-heading">
              <div className="fd-table-filter-exports">{downloadControls}</div>
              <h2>Upcoming reservations</h2><label className="fd-control fd-search fd-page-search">
            <SalonIcon name="search" />
            <input type="search" aria-label="Search reservations" placeholder="Search reservations..." value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
          </label>
            </header>
          )}>
          <thead>
            <tr>
              <th scope="col">No.</th>
              <th scope="col">Customer</th>
              <th scope="col">Mobile number</th>
              <th scope="col">Chair</th>
              <th scope="col">Services</th>
              <th scope="col">Start time</th>
              <th scope="col">Total duration</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {(reservations?.data ?? []).map((row, index) => <tr key={row.id}>
              <td>{(reservations.from ?? 1) + index}</td><td>{row.customer_name}</td><td>{row.mobile}</td><td>{row.chair_name ?? "—"}</td>
              <td>{row.services.map((service) => service.name).join(", ") || "—"}</td>
              <td>{row.starts_at?.replace("T", " ").slice(0, 16)}</td><td>{row.duration_minutes ?? 0} min</td>
              <td><span className="fd-badge fd-blue">Booked</span></td>
            </tr>)}
          </tbody>
        </DetailTable>
        <SettingsPagination loading={result.loading || result.refreshing || result.searching || result.filtering} frontDesk pagination={reservations} onPage={setPage} label="reservations" />
      </section>
    </div>
  );
}
