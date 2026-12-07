import React, { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useSession } from "../pages/auth/session";
import logo from "../assets/images/salonos-wordmark.png";
import { settingsLogo } from "../pages/salon-settings/settingsApi";
import SalonIcon from "../components/SalonIcon.jsx";

const dashboardPath = "/front-desk-and-customers/receptionist-dashboard";
const modules = [
  {
    slug: "front-desk-and-customers", label: "Front Desk", icon: "home",
    pages: [
      ["Overview", "receptionist-dashboard", "home"],
      ["Appointments", "bookings-and-appointments", "calendar"],
      ["Reminders", "appointments-and-reminders", "bell"],
      ["Live Floor", "chairs-and-live-floor", "chair"],
      ["Check-in & Queue", "walk-in-check-in", "ticket"],
      ["Service Tickets", "service-ticket-and-checkout", "receipt"],
      ["Customer Directory", "customer-directory", "users"],
    ],
  },
  {
    slug: "services-and-inventory", label: "Services & Inventory", icon: "layers",
    pages: [
      ["Add Service", "create-service", "plus"],
      ["All Services", "service-catalog", "scissors"],
      ["Add Inventory", "product-form", "plus"],
      ["All Inventory", "inventory-products", "box"],
      ["Stock Corrections", "stock-corrections", "settings"],
      ["Stock History", "stock-history", "calendarCheck"],
      ["Inventory Overview", "inventory-overview", "chart"],
    ],
  },
  {
    slug: "employees-and-hr", label: "Employees & HR", icon: "users",
    pages: [
      ["Employee Directory", "employee-directory", "users"],
      ["Shift Schedule", "shifts-and-work-schedule", "calendar"],
      ["Attendance Register", "attendance-register", "calendarCheck"],
      ["Leaves & Availability", "leaves-and-availability", "calendarCheck"],
    ],
  },
  {
    slug: "finance-and-reports", label: "Finance & Reports", icon: "chart",
    pages: [
      ["Overview", "finance-overview", "chart"],
      ["Daily Closing", "daily-closing", "coins"],
      ["Expenses", "expenses-register", "wallet"],
      ["Sales & Collections", "sales-and-collections-report", "trendingUp"],
      ["Finance & Stock", "financial-and-inventory-reports", "layers"],
      ["Services & Staff", "service-and-employee-reports", "users"],
    ],
  },
  {
    slug: "salon-settings", label: "Salon Settings", icon: "settings",
    pages: [
      ["Salon Profile", "salon-profile", "settings"],
      ["Theme & Colors", "theme-and-colors", "settings"],
      ["Chairs Management", "chairs-management", "chair"],
      ["Opening Hours", "opening-hours", "calendar"],
      ["Holidays & Closures", "holidays-and-closures", "calendarCheck"],
      ["Subscription History", "subscription-details", "layers"],
    ],
  },
  {
    slug: "help", label: "Help", icon: "help",
    pages: [["Keyboard Shortcuts", "keyboard-shortcuts", "help"]],
  },
];

const superAdmin = {
  slug: "super-admin", label: "Super Admin", icon: "chart",
  pages: [
    ["Salon Setup", "create-salon", "plus"],
    ["Platform Overview", "platform-dashboard", "chart"],
    ["Registered Salons", "registered-salons", "spreadsheet"],
  ],
};

export default function Sidebar({ open, onNavigate }) {
  const { pathname } = useLocation();
  const session = useSession();
  const salonLogo = settingsLogo(session?.salon_brand?.logo_path);
  const salonName = session?.salon_brand?.name;
  const [selection, setSelection] = useState(null);
  const expanded = selection?.pathname === pathname ? selection.slug : pathname.split("/")[1];
  const isSuperAdmin = session?.role === "super_admin";
  const groups = isSuperAdmin ? [superAdmin] : modules;
  const overviewPath = isSuperAdmin ? "/super-admin/platform-dashboard" : dashboardPath;

  return (
    <aside className={`workspace-sidebar p-3 ${open ? "is-open" : ""}`} id="workspace-navigation">
      <Link to={overviewPath} className={`brand-link${salonLogo ? " has-salon-logo" : ""}`} onClick={onNavigate} aria-label="SalonOS overview">
        <img src={salonLogo || logo} alt={salonLogo ? `${salonName || "Salon"} logo` : "SalonOS"} />
      </Link>
      <nav className="fd-navigation" aria-label="Main navigation">
        {groups.map(({ slug, label, icon, pages }) => {
          const isExpanded = expanded === slug;
          const groupId = `module-links-${slug}`;

          return (
            <section className={icon ? "fd-nav-group" : "fd-nav-section"} key={slug}>
              <button
                className={`fd-nav-heading${icon ? " fd-nav-module" : ""}`}
                type="button"
                aria-expanded={isExpanded}
                aria-controls={groupId}
                onClick={() => setSelection({ pathname, slug: isExpanded ? null : slug })}
              >
                {icon && <SalonIcon name={icon} />}
                <span>{label}</span>
                <SalonIcon className="fd-nav-chevron" name="down" size={17} />
              </button>
              <div id={groupId} hidden={!isExpanded}>
                {pages
                  .filter(([, page]) => page !== "theme-and-colors" || session?.role === "salon_admin")
                  .map(([name, page, pageIcon]) => (
                  <NavLink
                    className={({ isActive }) => `fd-nav-link${isActive ? " is-active" : ""}`}
                    to={`/${slug}/${page}`}
                    end
                    onClick={onNavigate}
                    key={page}
                  >
                    <SalonIcon name={pageIcon} />
                    <span>{name}</span>
                  </NavLink>
                ))}
              </div>
            </section>
          );
        })}
      </nav>
    </aside>
  );
}
