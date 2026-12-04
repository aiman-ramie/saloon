import React, { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import PageLoading from "./PageLoading.jsx";
import Footer from "./Footer.jsx";
import Sidebar from "./Sidebar.jsx";

export default function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { pathname, search } = useLocation();
  const frontDesk = pathname === "/dashboard"
    || pathname.startsWith("/front-desk-and-customers/")
    || pathname.startsWith("/services-and-inventory/")
    || pathname.startsWith("/employees-and-hr/")
    || pathname.startsWith("/super-admin")
    || pathname.startsWith("/help/");
  const toggleSidebar = useCallback(() => {
    if (window.matchMedia("(min-width: 992px)").matches) {
      setSidebarCollapsed((collapsed) => !collapsed);
    } else {
      setMenuOpen((open) => !open);
    }
  }, []);

  useEffect(() => {
    if (!frontDesk) return;

    function handleShortcut(event) {
      if (!event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || event.key.toLowerCase() !== "b") return;
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false'])")) return;
      event.preventDefault();
      if (!event.repeat) toggleSidebar();
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [frontDesk, toggleSidebar]);

  return (
    <div className={`workspace front-desk-workspace${frontDesk && sidebarCollapsed ? " fd-sidebar-collapsed" : ""}`}>
      <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} frontDesk={frontDesk} />
      {menuOpen && <button className="sidebar-backdrop d-lg-none" type="button" onClick={() => setMenuOpen(false)} aria-label="Close navigation" />}
      <div className="workspace-content d-flex flex-column min-vh-100">
        <main className={frontDesk ? "front-desk-main flex-grow-1" : "container-fluid flex-grow-1 px-3 px-lg-4 py-4"} id="main-content">
          <PageLoading key={pathname + search}>
            <Outlet context={{ menuOpen, sidebarCollapsed, toggleSidebar }} />
          </PageLoading>
        </main>
        {!frontDesk && <Footer />}
      </div>
    </div>
  );
}
