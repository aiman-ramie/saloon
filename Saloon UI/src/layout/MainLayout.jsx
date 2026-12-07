import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import PageLoading from "./PageLoading.jsx";
import Footer from "./Footer.jsx";
import Sidebar from "./Sidebar.jsx";
import { useSession } from "../auth/session";
import { DEFAULT_SALON_THEME, getSalonThemeStyle } from "./salonThemes.js";

export default function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { pathname, search } = useLocation();
  const session = useSession();
  const brand = session?.salon_id ? session.salon_brand : null;
  const brandTheme = brand?.brand_theme;
  const roleLabel = typeof session?.role === "string"
    ? session.role.split("_").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ") || "Workspace"
    : "Workspace";
  const themeStyle = useMemo(
    () => (brand ? getSalonThemeStyle(brandTheme || DEFAULT_SALON_THEME, brand.brand_palette) : undefined),
    [brand, brandTheme],
  );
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

  useEffect(() => {
    if (!themeStyle) return undefined;
    const rootStyle = document.documentElement.style;
    const previous = Object.keys(themeStyle).map((property) => [property, rootStyle.getPropertyValue(property)]);
    Object.entries(themeStyle).forEach(([property, value]) => rootStyle.setProperty(property, value));

    return () => previous.forEach(([property, value]) => {
      if (value) rootStyle.setProperty(property, value);
      else rootStyle.removeProperty(property);
    });
  }, [themeStyle]);

  return (
    <div className={`workspace front-desk-workspace${frontDesk && sidebarCollapsed ? " fd-sidebar-collapsed" : ""}`} data-salon-theme={themeStyle ? "" : undefined}>
      <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} frontDesk={frontDesk} />
      {menuOpen && <button className="sidebar-backdrop d-lg-none" type="button" onClick={() => setMenuOpen(false)} aria-label="Close navigation" />}
      <div className="workspace-content d-flex flex-column min-vh-100">
        <main className={frontDesk ? "front-desk-main flex-grow-1" : "container-fluid flex-grow-1 px-3 px-lg-4 py-4"} id="main-content">
          <PageLoading key={pathname + search}>
            <Outlet context={{ menuOpen, sidebarCollapsed, toggleSidebar }} />
          </PageLoading>
        </main>
        {frontDesk
          ? <footer className="fd-status-bar">
            <span className="fd-status-item fd-status-active">Session active</span>
            <span className="fd-status-item">{brand?.name || "SalonOS"}</span>
            <span className="fd-status-item">Logged in: {session?.name || session?.username || "User"}</span>
            <span className="fd-status-item">Role: {roleLabel}</span>
            <span className="fd-status-shortcut"><kbd>Ctrl</kbd> + <kbd>B</kbd> Toggle sidebar</span>
          </footer>
          : <Footer />}
      </div>
    </div>
  );
}
