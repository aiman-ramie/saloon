import { TABLE_PAGE_SIZE } from "../../components/tablePagination";
import DetailTable from "../../components/DetailTable.jsx";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { useSettingsData, useSettingsSave } from "./settingsApi";
import SettingsPagination from "../../components/SettingsPagination.jsx";
import { confirmAction } from "../../components/feedback.js";


export default function ChairsManagementPage() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const { save, pending } = useSettingsSave();
  const [statusFilter, setStatusFilter] = useState("All status");
  const result = useSettingsData("/salon/chairs", {
    search: query.trim(), page, per_page: TABLE_PAGE_SIZE,
    ...(statusFilter !== "All status" && { active: statusFilter === "Active" ? 1 : 0 }),
  });
  const rows = (result.data?.data ?? []).map((row) => ({
    ...row, code: row.id, status: row.active ? "Active" : "Inactive",
    liveState: { free: "Available", in_service: "In Service", inactive: "Offline" }[row.live_state],
  }));

  async function toggleStatus(chair) {
    if (pending) return;
    const active = chair.status === "Active";
    if (active && !await confirmAction({ title: "Deactivate chair?", message: chair.name, confirmLabel: "Deactivate" })) return;
    if (active) await save("post", `/salon/chairs/${chair.id}/deactivate`, null, "Chair deactivated.", result.refresh);
    else await save("patch", `/salon/chairs/${chair.id}`, { name: chair.name, active: true }, "Chair activated.", result.refresh);
  }

  function closeMenu(event) {
    event.currentTarget.closest("[popover]")?.hidePopover();
  }

  return (
    <div className="fd-dashboard fd-workflow-page settings-page">
      <FrontDeskHeader title="Chairs Management">
        <Link className="fd-control" to="/services-and-inventory/create-service"><SalonIcon name="scissors" />Add service</Link>
        <Link className="fd-control" to="/services-and-inventory/product-form"><SalonIcon name="box" />Add product</Link>
      </FrontDeskHeader>
      <p className="settings-page-description">Manage your salon chairs, their details, status, and live state.</p>

      <section className="fd-card fd-page-panel fd-register-panel settings-chair-panel" aria-label="Salon chairs">
        <header className="fd-card-heading fd-table-section-heading">
          <h2>Chairs</h2>
        </header>
        <DetailTable title="Chairs" result={result} className="table align-middle mb-0 fd-table fd-workflow-table"
          toolbar={(downloadControls) => (
            <div className="settings-list-toolbar fd-table-toolbar">
            <div className="fd-field settings-status-filter">
              <label htmlFor="chair-status-filter">Status</label>
              <select className="fd-input" id="chair-status-filter" name="status" value={statusFilter}
                onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}>
                <option>All status</option>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
            <Link className="fd-control fd-primary" to="/salon-settings/chair-form"><SalonIcon name="plus" />Add chair</Link>
              <div className="fd-table-search-tools">
                <label className="fd-control fd-search fd-page-search">
                  <SalonIcon name="search" />
                  <input id="chair-search" name="chairSearch" type="search" maxLength={120} aria-label="Search chairs"
                    placeholder="Search by chair or customer name" value={query} onChange={(event) => {
                      setQuery(event.target.value);
                      setPage(1);
                    }} />
                </label>
                <div className="fd-table-filter-exports">{downloadControls}</div>
              </div>
            </div>
          )}>
          <thead>
            <tr>
              <th scope="col">Chair ID</th>
              <th scope="col">Chair name</th>
              <th scope="col">Status</th>
              <th scope="col">Description</th>
              <th scope="col">Live state</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((chair) => {
              const actionId = `chair-actions-${chair.id}`;
              return (
                <tr key={chair.id}>
                  <td>{chair.code}</td>
                  <td>{chair.name}</td>
                  <td><span className={`settings-status-badge ${chair.status === "Active" ? "is-open" : "is-closed"}`}>{chair.status}</span></td>
                  <td className="settings-description-cell">{chair.description ?? "—"}</td>
                  <td><span className={`settings-status-badge ${chair.liveState === "Available" ? "is-open" : chair.liveState === "In Service" ? "is-busy" : "is-closed"}`}>{chair.liveState}</span></td>
                  <td className="fd-row-action-cell">
                    <button className="appointment-row-action" type="button" aria-label={`Actions for ${chair.name}`}
                      popovertarget={actionId} onClick={(event) => {
                        const bounds = event.currentTarget.getBoundingClientRect();
                        const menu = document.getElementById(actionId);
                        menu.style.setProperty("--action-right", `${window.innerWidth - bounds.right}px`);
                        const menuHeight = 2 * 34 + 12;
                        const top = bounds.bottom + 4 + menuHeight <= window.innerHeight
                          ? bounds.bottom + 4
                          : Math.max(4, bounds.top - menuHeight - 4);
                        menu.style.setProperty("--action-top", `${top}px`);
                      }}>•••</button>
                    <div className="appointment-row-actions" id={actionId} popover="auto">
                      <Link to={`/salon-settings/chair-form?chairId=${chair.id}`}><SalonIcon name="edit" size={16} />Edit chair</Link>
                      {chair.status === "Active" ? (
                        <button type="button" onClick={(event) => { toggleStatus(chair); closeMenu(event); }}>
                          <SalonIcon name="close" size={16} />Deactivate
                        </button>
                      ) : (
                        <button type="button" onClick={(event) => { toggleStatus(chair); closeMenu(event); }}>
                          <SalonIcon name="check" size={16} />Activate
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {result.data && rows.length === 0 && <tr><td colSpan={6} className="text-center">No chairs match your filters.</td></tr>}
          </tbody>
        </DetailTable>
        <SettingsPagination filtering={result.filtering} loading={result.loading || result.refreshing || result.searching || result.filtering} pagination={result.data} onPage={setPage} label="chairs" />
      </section>
    </div>
  );
}
