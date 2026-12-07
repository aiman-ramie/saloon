import usePageTitle from "./usePageTitle.js";
import React from "react";
import { useOutletContext } from "react-router-dom";
import useLogout from "../pages/auth/useLogout.js";

export default function PageHeader({ title, children }) {
  usePageTitle(title);
  const { menuOpen, sidebarCollapsed, toggleSidebar } = useOutletContext();
  const { logout, pending, error } = useLogout();

  return (
    <header className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
      <h1 className="h2 fw-bold mb-0">{title}</h1>
      <div className="d-flex flex-wrap align-items-center gap-2">
        {children}
        <button className={`btn btn-outline-secondary btn-sm ${sidebarCollapsed ? "" : "d-lg-none"}`}
          type="button" aria-controls="workspace-navigation" aria-expanded={menuOpen} onClick={toggleSidebar}>Menu</button>
        <button className="btn btn-outline-primary btn-sm" type="button" onClick={logout} disabled={pending}>
          {pending ? "Signing out…" : "Logout"}
        </button>
        {error && <span role="alert">{error}</span>}
      </div>
    </header>
  );
}
