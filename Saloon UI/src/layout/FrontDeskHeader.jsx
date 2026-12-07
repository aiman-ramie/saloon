import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useOutletContext } from "react-router-dom";
import DetailExports from "./DetailExports.jsx";
import useLogout from "../auth/useLogout.js";
import SalonIcon from "./SalonIcon.jsx";
import { useSession } from "../auth/session";

const moduleHeaders = [
  {
    prefix: "/super-admin",
    key: "super-admin",
    label: "Super Admin",
    description: "Platform operations and salon administration",
    icon: "chart",
    actions: [
      { label: "Registered salons", to: "/super-admin/registered-salons", icon: "home" },
      { label: "New salon", to: "/super-admin/create-salon", icon: "plus", primary: true },
    ],
  },
  {
    prefix: "/front-desk-and-customers",
    key: "front-desk",
    label: "Front Desk",
    description: "Manage appointments, customers and front desk operations",
    icon: "home",
    actions: [
      { label: "New Booking", to: "/front-desk-and-customers/book-a-service", icon: "calendar", primary: true },
      { label: "Add Customer", to: "/front-desk-and-customers/add-customer", icon: "userPlus" },
      { label: "Walk-in", to: "/front-desk-and-customers/walk-in-check-in", icon: "ticket" },
      { label: "Service Ticket", to: "/front-desk-and-customers/service-ticket-and-checkout", icon: "receipt" },
      { label: "Live Floor", to: "/front-desk-and-customers/chairs-and-live-floor", icon: "chair" },
      { label: "Customers", to: "/front-desk-and-customers/customer-directory", icon: "users" },
    ],
  },
  {
    prefix: "/services-and-inventory",
    key: "inventory",
    label: "Services & Inventory",
    description: "Manage salon services, products and stock",
    icon: "layers",
    actions: [
      { label: "Add service", to: "/services-and-inventory/create-service", icon: "scissors" },
      { label: "Add inventory", to: "/services-and-inventory/product-form", icon: "box", primary: true },
    ],
  },
  {
    prefix: "/employees-and-hr",
    key: "employees",
    label: "Employees & HR",
    description: "Manage your team, attendance and work schedules",
    icon: "users",
    actions: [
      { label: "Add employee", to: "/employees-and-hr/employee-form", icon: "userPlus" },
      { label: "Mark attendance", to: "/employees-and-hr/attendance-form", icon: "calendarCheck", primary: true },
    ],
  },
  {
    prefix: "/finance-and-reports",
    key: "finance",
    label: "Finance & Reports",
    description: "Track salon finances, daily closing and performance",
    icon: "chart",
    actions: [
      { label: "Daily closing", to: "/finance-and-reports/daily-closing", icon: "coins" },
      { label: "Record expense", to: "/finance-and-reports/expense-form", icon: "wallet", primary: true },
    ],
  },
  {
    prefix: "/salon-settings",
    key: "settings",
    label: "Salon Settings",
    description: "Manage salon details, appearance and operating hours",
    icon: "settings",
    actions: [
      { label: "Salon profile", to: "/salon-settings/salon-profile", icon: "settings" },
      { label: "Opening hours", to: "/salon-settings/opening-hours", icon: "calendar", primary: true },
    ],
  },
  {
    prefix: "/help",
    key: "help",
    label: "Help",
    description: "Shortcuts and guidance for your SalonOS workspace",
    icon: "help",
    actions: [
      { label: "Keyboard shortcuts", to: "/help/keyboard-shortcuts", icon: "help", primary: true },
    ],
  },
];

<<<<<<< HEAD
export default function FrontDeskHeader({ title, variant = "salon", leadingShortcut, quickPagesAction, exportReady = false, exportBrand, children }) {
=======
function roleLabel(role) {
  if (typeof role !== "string") return "Workspace";
  return role.split("_").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ") || "Workspace";
}

export default function FrontDeskHeader({ title, leadingShortcut, exportReady = false, exportBrand, children }) {
>>>>>>> origin/new-updated-and-file-design
  const { menuOpen, sidebarCollapsed, toggleSidebar } = useOutletContext();
  const { pathname } = useLocation();
  const session = useSession();
  const { logout, pending, error } = useLogout();
  const [accountOpen, setAccountOpen] = useState(false);
  const [clock, setClock] = useState(() => new Date());
  const accountMenu = useRef(null);
  const accountButton = useRef(null);
  const module = moduleHeaders.find(({ prefix }) => pathname.startsWith(prefix)) ?? moduleHeaders[1];
  const clockLabel = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(clock);
  const defaultActions = module.actions.map(({ label, to, icon, primary }) => (
    <Link className={`fd-control fd-header-action${primary ? " fd-primary" : ""}`} to={to} key={to}>
      <SalonIcon name={icon} />{label}
    </Link>
  ));
  const actions = React.Children.count(children) ? children : defaultActions;

  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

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
    <header className={`fd-header fd-header-${module.key}`}>
      <div className="fd-header-toolbar">
        <div className="fd-header-actions">
          {actions}
          {exportReady && <DetailExports title={title} brand={exportBrand} />}
        </div>
        <div className="fd-header-tools">
          {module.key === "front-desk" && (
            <Link className="fd-header-tool" to="/front-desk-and-customers/appointments-and-reminders" aria-label="Reminders" title="Reminders">
              <SalonIcon name="bell" />
            </Link>
          )}
          {module.key !== "super-admin" && (
            <Link className="fd-header-tool" to="/salon-settings/salon-profile" aria-label="Salon settings" title="Salon settings">
              <SalonIcon name="settings" />
            </Link>
          )}
          <Link className="fd-header-tool" to="/help/keyboard-shortcuts" aria-label="Help" title="Help">
            <SalonIcon name="help" />
          </Link>
          <div className="fd-header-profile">
            <div className="fd-header-profile-copy">
              <strong>{session?.name || session?.username || "SalonOS"}</strong>
              <span>{roleLabel(session?.role)}{session?.salon_brand?.name ? ` · ${session.salon_brand.name}` : ""}</span>
            </div>
            <div className="fd-account" ref={accountMenu}>
              <button className="fd-header-account-button" type="button" ref={accountButton} aria-label="Account options"
                aria-expanded={accountOpen} aria-controls="fd-account-options" onClick={() => setAccountOpen(!accountOpen)}>
                <SalonIcon name="user" />
                <SalonIcon className="fd-header-account-chevron" name="down" size={15} />
              </button>
              <div className="fd-account-menu" id="fd-account-options" hidden={!accountOpen}>
                {module.key !== "super-admin" && <Link to="/salon-settings/salon-profile"><SalonIcon name="settings" size={16} /> Settings</Link>}
                <button type="button" onClick={logout} disabled={pending}><SalonIcon name="logout" size={16} />{pending ? "Signing out…" : "Logout"}</button>
                {error && <p className="fd-form-error" role="alert">{error}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="fd-header-main">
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
          <span className="fd-header-module-icon"><SalonIcon name={module.icon} size={24} /></span>
          <div className="fd-header-copy">
            <h1>{title}</h1>
            <p>{module.description}</p>
          </div>
        </div>
        <div className="fd-header-meta">
          {leadingShortcut && <div className="fd-header-date">{leadingShortcut}</div>}
          <div className="fd-header-clock">
            <SalonIcon name="clock" size={19} />
            <time dateTime={clock.toISOString()}>{clockLabel}</time>
          </div>
<<<<<<< HEAD
          {quickPagesAction && <div className="fd-quick-pages-action">{quickPagesAction}</div>}
        </nav>
      </header>
=======
        </div>
      </div>
    </header>
>>>>>>> origin/new-updated-and-file-design
  );
}
