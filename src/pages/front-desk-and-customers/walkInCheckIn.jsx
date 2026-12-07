import { useTableFilters } from "../../components/useTableFilters";
import { TABLE_PAGE_SIZE } from "../../components/tablePagination";
import DetailTable from "../../components/DetailTable.jsx";
import { useFrontDeskData, useFrontDeskSave } from "./frontDeskApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import SettingsPagination from "../../components/SettingsPagination.jsx";
import { confirmAction } from "../../components/feedback.js";
import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";

export default function WalkInCheckInPage() {
  const [tab, setTab] = useState("walk-in");
  const [search, setSearch] = useState("");
  const [selection, setSelection] = useState(null);
  const searchInput = useRef(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const options = useFrontDeskData(tab === "walk-in" ? "/front-desk/form-options" : "/appointments",
    tab === "walk-in" ? { search: search.trim() } : { search: search.trim(), status: "confirmed", per_page: 25 });
  const [filters, changeFilter] = useTableFilters(setPage);
  const queue = useFrontDeskData("/visits", { status: "waiting", page, per_page: TABLE_PAGE_SIZE, search: query.trim(), ...filters });
  const { save, pending } = useFrontDeskSave();
  const records = tab === "walk-in" ? options.data?.customers?.data ?? [] : options.data?.data ?? [];

  function changeTab(nextTab) {
    if (tab === nextTab) return;
    setTab(nextTab);
    setSearch("");
    setSelection(null);
  }

  function clearSelection() {
    setSelection(null);
    setSearch("");
    searchInput.current?.focus();
  }

  function addToQueue(event) {
    event.preventDefault();
    if (!selection) return;
    const id = selection.id;
    save("post", tab === "walk-in" ? "/visits/walk-in" : `/appointments/${id}/check-in`,
      tab === "walk-in" ? { customer_id: id } : {}, "Customer added to the queue.", () => {
        clearSelection();
        queue.refresh();
        options.refresh();
        setPage(1);
      });
  }
  return (
    <div className="fd-dashboard fd-workflow-page">
      <FrontDeskHeader title="Walk-in & Visit Check-in" />
      <section className="fd-card fd-page-panel fd-checkin-shell" aria-labelledby="fd-checkin-title">
        <header className="fd-card-heading fd-checkin-heading">
          <div className="fd-checkin-heading-title">
            <span className="fd-checkin-heading-icon"><SalonIcon name={tab === "walk-in" ? "userPlus" : "calendarCheck"} size={22} /></span>
            <h2 id="fd-checkin-title">{tab === "walk-in" ? "New walk-in" : "Appointment check-in"}</h2>
          </div>
          <div className="fd-tabs" role="group" aria-label="Check-in type">
            <button type="button" aria-pressed={tab === "walk-in"} className={tab === "walk-in" ? "is-active" : ""}
              onClick={() => changeTab("walk-in")}>Walk-in</button>
            <button type="button" aria-pressed={tab === "appointment"} className={tab === "appointment" ? "is-active" : ""}
              onClick={() => changeTab("appointment")}>Appointment check-in</button>
          </div>
        </header>
        <form className="fd-checkin-form" onSubmit={addToQueue} autoComplete="off">
          <div className="fd-field">
            <label htmlFor="walk-in-search">{tab === "walk-in" ? "Customer" : "Appointment"}</label>
            <div className="fd-walk-in-search">
              <SalonIcon name="search" size={19} />
              <input className="fd-input" id="walk-in-search" ref={searchInput} type="search" maxLength={120}
                placeholder="Search name or mobile" value={search}
                onChange={(event) => { setSearch(event.target.value); setSelection(null); }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    if (!selection && search.trim() && records.length === 1) setSelection(records[0]);
                  }
                }} />
            </div>
            <SettingsLoad compact result={options} />
            {selection ? (
              <div className="fd-walk-in-selected">
                <SalonIcon name={tab === "walk-in" ? "user" : "calendar"} size={20} />
                <div><strong>{selection.full_name ?? selection.customer_name}</strong>
                  <small>{selection.mobile}{selection.starts_at && ` · ${selection.starts_at.replace("T", " ").slice(0, 16)}`}</small>
                </div>
                <button type="button" className="appointment-row-action" aria-label="Clear selection" onClick={clearSelection}>
                  <SalonIcon name="close" size={17} />
                </button>
              </div>
            ) : search.trim() && options.data && (
              records.length ? (
                <ul className="fd-walk-in-results" aria-label={tab === "walk-in" ? "Matching customers" : "Matching appointments"}>
                  {records.map((item) => (
                    <li key={item.id}>
                      <button type="button" onClick={() => {
                        setSelection(item);
                        searchInput.current?.focus();
                      }}>
                        <SalonIcon name={tab === "walk-in" ? "user" : "calendar"} size={18} />
                        <span><strong>{item.full_name ?? item.customer_name}</strong>
                          <small>{item.mobile}{item.starts_at && ` · ${item.starts_at.replace("T", " ").slice(0, 16)}`}</small>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : <small className="fd-walk-in-empty" role="status">No matches. Try another name or number.</small>
            )}
          </div>
          <div className="fd-walk-in-form-actions">
            {tab === "walk-in" && <Link className="fd-control" to="/front-desk-and-customers/add-customer">
              <SalonIcon name="userPlus" size={18} /> Add customer
            </Link>}
            <button className="fd-control fd-primary" type="submit" disabled={pending || !selection}>
              <SalonIcon name="plus" />Add to queue
            </button>
          </div>
        </form>
      </section>
      <section className="fd-card fd-page-panel fd-queue-panel" aria-labelledby="waiting-queue-title">
        <header className="fd-card-heading fd-table-section-heading">
          <h2 id="waiting-queue-title">Waiting queue</h2>
        </header>
        <DetailTable title="Waiting queue" result={queue} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <header className="fd-card-heading fd-queue-heading fd-table-toolbar">
              <div className="fd-detail-filters">
                <label className="fd-control fd-detail-filter">
                  <span>Arrival date</span>
                  <input type="date" value={filters.arrival_date ?? ""} onChange={(event) => changeFilter("arrival_date", event.target.value)} />
                </label>
              </div>
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input id="waiting-queue-search" name="queueSearch" type="search" aria-label="Search waiting queue"
                    placeholder="Search queue..." value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
                </label>
                <div className="fd-table-filter-exports">{downloadControls}</div>
              </div>
            </header>
          )}>
          <thead>
            <tr>
              <th scope="col">No.</th>
              <th scope="col">Customer</th>
              <th scope="col">Mobile</th>
              <th scope="col">Arrived at</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>{(queue.data?.data ?? []).map((item) => {
            const actionId = `queue-actions-${item.id}`;
            const statusClass = item.status === "In Service" ? "fd-green" : "fd-blue";
            return (
              <tr key={`${item.customer_name}-${item.id}`}>
                <td>{item.queue_number}</td>
                <td><Link className="fd-table-link" to={`/front-desk-and-customers/walk-in-details?visit=${item.id}`}>{item.customer_name}</Link></td>
                <td>{item.mobile}</td>
                <td>{item.created_at?.slice(11, 16)}</td>
                <td><span className={`fd-badge ${statusClass}`}>Waiting</span></td>
                <td>
                  <div className="fd-queue-actions">
                    <button className="appointment-row-action" type="button" aria-label={`Actions for ${item.customer_name}`}
                      popovertarget={actionId} onClick={(event) => {
                        const bounds = event.currentTarget.getBoundingClientRect();
                        const menu = document.getElementById(actionId);
                        menu.style.setProperty("--action-right", `${window.innerWidth - bounds.right}px`);
                        const menuHeight = 3 * 34 + 12;
                        const top = bounds.bottom + 4 + menuHeight <= window.innerHeight
                          ? bounds.bottom + 4
                          : Math.max(4, bounds.top - menuHeight - 4);
                        menu.style.setProperty("--action-top", `${top}px`);
                      }}>•••</button>
                    <div className="appointment-row-actions fd-queue-popover" id={actionId} popover="auto">
                      <Link to={`/front-desk-and-customers/assign-services-and-chair?visit=${item.id}`}><SalonIcon name="chair" size={16} />Assign services and chair</Link>
                      <button className="fd-queue-leave" type="button" disabled={pending} onClick={async (event) => {
                        event.currentTarget.closest("[popover]")?.hidePopover();
                        if (await confirmAction({ title: "Mark as left without service?", confirmLabel: "Close visit" })) {
                          await save("post", `/visits/${item.id}/left-without-service`, {}, "Visit closed.", () => { setPage(1); queue.refresh(); });
                        }
                      }}><SalonIcon name="logout" size={16} />Left Without Service</button>
                    </div>
                  </div>
                </td>
              </tr>
            );
          })}
            {queue.data && queue.data.data.length === 0 && (
              <tr><td colSpan={6} className="text-center">{query.trim() ? "No visits match your search." : "No customers waiting."}</td></tr>
            )}
          </tbody>
        </DetailTable>
        <SettingsPagination filtering={queue.filtering} loading={queue.loading || queue.refreshing || queue.searching || queue.filtering} frontDesk pagination={queue.data} onPage={setPage} label="visits" />
      </section>
    </div>
  );
}
