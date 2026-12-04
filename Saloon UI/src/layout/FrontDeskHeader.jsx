import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useOutletContext } from "react-router-dom";
import DetailExports from "./DetailExports.jsx";
import useLogout from "../auth/useLogout.js";
import SalonIcon from "./SalonIcon.jsx";

const pageShortcutGroups = [
  {
    prefix: "/super-admin",
    pages: [
      { label: "Dashboard", to: "/super-admin/platform-dashboard", icon: "chart" },
      { label: "Registered salons", to: "/super-admin/registered-salons", icon: "home" },
      { label: "Create salon", to: "/super-admin/create-salon", icon: "plus" },
    ],
  },
  {
    prefix: "/front-desk-and-customers",
    pages: [
      { label: "Overview", to: "/front-desk-and-customers/receptionist-dashboard", icon: "home" },
      { label: "Appointments", to: "/front-desk-and-customers/bookings-and-appointments", icon: "calendar" },
      { label: "Service tickets", to: "/front-desk-and-customers/service-ticket-and-checkout", icon: "receipt" },
      { label: "Customers", to: "/front-desk-and-customers/customer-directory", icon: "users" },
    ],
  },
  {
    prefix: "/services-and-inventory",
    pages: [
      { label: "Overview", to: "/services-and-inventory/inventory-overview", icon: "chart" },
      { label: "Inventory", to: "/services-and-inventory/inventory-products", icon: "box" },
      { label: "Stock history", to: "/services-and-inventory/stock-history", icon: "calendarCheck" },
      { label: "Service catalog", to: "/services-and-inventory/service-catalog", icon: "scissors" },
    ],
  },
  {
    prefix: "/employees-and-hr",
    pages: [
      { label: "Employees", to: "/employees-and-hr/employee-directory", icon: "users" },
      { label: "Attendance", to: "/employees-and-hr/attendance-register", icon: "calendarCheck" },
      { label: "Shifts", to: "/employees-and-hr/shifts-and-work-schedule", icon: "calendar" },
      { label: "Leaves", to: "/employees-and-hr/leaves-and-availability", icon: "calendarCheck" },
    ],
  },
  {
    prefix: "/finance-and-reports",
    pages: [
      { label: "Overview", to: "/finance-and-reports/finance-overview", icon: "chart" },
      { label: "Daily closing", to: "/finance-and-reports/daily-closing", icon: "coins" },
      { label: "Expenses", to: "/finance-and-reports/expenses-register", icon: "wallet" },
      { label: "Sales report", to: "/finance-and-reports/sales-and-collections-report", icon: "trendingUp" },
    ],
  },
  {
    prefix: "/salon-settings",
    pages: [
      { label: "Profile", to: "/salon-settings/salon-profile", icon: "settings" },
      { label: "Chairs", to: "/salon-settings/chairs-management", icon: "chair" },
      { label: "Opening hours", to: "/salon-settings/opening-hours", icon: "calendar" },
      { label: "Holidays", to: "/salon-settings/holidays-and-closures", icon: "calendarCheck" },
    ],
  },
  {
    prefix: "/help",
    pages: [
      { label: "Keyboard shortcuts", to: "/help/keyboard-shortcuts", icon: "help" },
    ],
  },
];

export default function FrontDeskHeader({ title, variant = "salon", leadingShortcut, quickPagesAction, exportReady = false, exportBrand, children }) {
  const { menuOpen, sidebarCollapsed, toggleSidebar } = useOutletContext();
  const { pathname } = useLocation();
  const { logout, pending, error } = useLogout();
  const [accountOpen, setAccountOpen] = useState(false);
  const accountMenu = useRef(null);
  const accountButton = useRef(null);
  const pageShortcuts = pageShortcutGroups.find(({ prefix }) => pathname.startsWith(prefix))?.pages
    ?? pageShortcutGroups[1].pages;

  useEffect(() => {
    if (!accountOpen) return;

    function dismissOutside(event) {
      if (!accountMenu.current?.contains(event.target)) setAccountOpen(false);
    }
    function dismissWithEscape(event) {
      if (event.key !== "Escape") return;
      setAccountOpen(false);
      accountButton.current?.focus();
    }

    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissWithEscape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissWithEscape);
    };
  }, [accountOpen]);

  return (
      <header className="fd-header">
        <div className="fd-header-title">
          {sidebarCollapsed && <button className="fd-control fd-icon-control d-none d-lg-inline-flex" type="button" aria-controls="workspace-navigation"
            aria-expanded={false} aria-label="Show sidebar"
            aria-keyshortcuts="Control+B" title="Show sidebar (Ctrl+B)" onClick={toggleSidebar}>
            <SalonIcon name="sidebar" />
          </button>}
          {!menuOpen && <button className="fd-control fd-icon-control d-lg-none" type="button" aria-controls="workspace-navigation"
            aria-expanded={false} aria-label="Show sidebar"
            aria-keyshortcuts="Control+B" title="Show sidebar (Ctrl+B)" onClick={toggleSidebar}>
            <SalonIcon name="sidebar" />
          </button>}
          <h1>{title}</h1>
        </div>
        <div className="fd-shortcuts d-flex flex-wrap">
          {leadingShortcut}
          {variant === "inventory" ? children : variant === "super-admin" ? <>
            <Link className="fd-control" to="/super-admin/registered-salons">
              <SalonIcon name="home" />Registered salons
            </Link>
            <Link className="fd-control fd-primary" to="/super-admin/create-salon">
              <SalonIcon name="plus" />New salon
            </Link>
          </> : <>
            <Link className="fd-control" to="/front-desk-and-customers/add-customer">
              <SalonIcon name="userPlus" />Add customer
            </Link>
            <Link className="fd-control fd-primary" to="/front-desk-and-customers/book-a-service">
              <SalonIcon name="plus" />Add booking
            </Link>
          </>}
          {exportReady && <DetailExports title={title} brand={exportBrand} />}
          <div className="fd-account" ref={accountMenu}>
            <button className="fd-control fd-icon-control" type="button" ref={accountButton} aria-label="Account options"
              aria-expanded={accountOpen} aria-controls="fd-account-options" onClick={() => setAccountOpen(!accountOpen)}>
              <SalonIcon name="user" />
            </button>
            <div className="fd-account-menu" id="fd-account-options" hidden={!accountOpen}>
              <Link to="/salon-settings/salon-profile"><SalonIcon name="settings" size={16} /> Settings</Link>
              <button type="button" onClick={logout} disabled={pending}><SalonIcon name="logout" size={16} />{pending ? "Signing out…" : "Logout"}</button>
              {error && <p className="fd-form-error" role="alert">{error}</p>}
            </div>
          </div>
        </div>
        <nav className="fd-page-shortcuts" aria-label="Quick page links">
          <span>Quick pages</span>
          <div className="fd-page-shortcuts-list">
            {pageShortcuts.map(({ label, to, icon }) => (
              <Link className="fd-page-shortcut" to={to} key={to}
                aria-current={pathname === to || pathname.startsWith(`${to}/`) ? "page" : undefined}>
                <SalonIcon name={icon} size={16} />
                {label}
              </Link>
            ))}
          </div>
          {quickPagesAction && <div className="fd-quick-pages-action">{quickPagesAction}</div>}
        </nav>
      </header>
  );
}
