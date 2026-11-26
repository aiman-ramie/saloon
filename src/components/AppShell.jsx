import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  Coins,
  Leaf,
  LayoutDashboard,
  Menu,
  Plus,
  Scissors,
  Search,
  Settings,
  Shield,
  Users,
  UserPlus,
  X,
  Zap,
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { screens } from "../router.jsx";

const categoryIcons = {
  "Front Desk & Customers": LayoutDashboard,
  "Services & Inventory": Scissors,
  "Employees & HR": Users,
  "Finance & Reports": BarChart3,
  "Salon Settings": Settings,
  "Super Admin": Shield,
  Help: CircleHelp,
};

const shortcutDefinitions = {
  "Front Desk & Customers": [
    ["New booking", "Book a Service", CalendarDays],
    ["Walk-in", "Walk-in and Visit Check-in", UserPlus],
    ["Customers", "Customer Directory", Users],
    ["Live floor", "Chairs and Live Floor", Scissors],
    ["Checkout", "Checkout Form", Coins],
    ["Appointments", "Bookings and Appointments", Clock3],
  ],
  "Employees & HR": [
    ["Add Employee", "Employee Form", UserPlus],
    ["Attendance", "Attendance Register", CalendarDays],
    ["Leaves", "Leaves and Availability", Leaf],
    ["Payroll", "Salary Payment Form", Coins],
    ["Employee Directory", "Employee Directory", Users],
    ["Shift Form", "Shift Form", Clock3],
  ],
  "Finance & Reports": [
    ["Add expense", "Expense Form", Plus],
    ["Daily closing", "Daily Closing", CalendarDays],
    ["Finance overview", "Finance Overview", Coins],
    ["Sales report", "Sales and Collections Report", BriefcaseBusiness],
  ],
  "Services & Inventory": [
    ["Create service", "Create Service", Scissors],
    ["Products", "Inventory Products", BriefcaseBusiness],
    ["Receive stock", "Receive Stock Form", Plus],
    ["Stock history", "Stock History", Clock3],
  ],
  "Salon Settings": [
    ["Salon profile", "Salon Profile", BriefcaseBusiness],
    ["Opening hours", "Opening Hours", Clock3],
    ["Chairs", "Chairs Management", Scissors],
    ["My profile", "My Profile", Users],
  ],
  "Super Admin": [
    ["Platform dashboard", "Platform Dashboard", LayoutDashboard],
    ["Registered salons", "Registered Salons", BriefcaseBusiness],
    ["Create salon", "Create Salon and Assign Package", Plus],
  ],
  Help: [["Keyboard shortcuts", "Keyboard Shortcuts", CircleHelp]],
};

const screenShortcutDefinitions = {
  "Receptionist Dashboard": [
    ["New booking", "Book a Service", CalendarDays],
    ["Walk-in check-in", "Walk-in and Visit Check-in", UserPlus],
    ["Live floor", "Chairs and Live Floor", Scissors],
    ["Appointments", "Bookings and Appointments", Clock3],
  ],
  "Bookings and Appointments": [
    ["New booking", "Book a Service", CalendarDays],
    ["Appointment actions", "Appointment Actions", Check],
    ["Reminder queue", "Appointments and Reminders", Clock3],
    ["Live floor", "Chairs and Live Floor", Scissors],
  ],
  "Appointment Actions": [
    ["Bookings list", "Bookings and Appointments", CalendarDays],
    ["Check in", "Walk-in and Visit Check-in", UserPlus],
    ["Customer history", "Customer History and Visit Details", Users],
    ["Reminder queue", "Appointments and Reminders", Clock3],
  ],
  "Chairs and Live Floor": [
    ["Check in visitor", "Walk-in and Visit Check-in", UserPlus],
    ["Assign service", "Assign Services and Chair", Scissors],
    ["Open ticket", "Service Ticket and Checkout", Coins],
    ["Bookings", "Bookings and Appointments", CalendarDays],
  ],
  "Service Ticket and Checkout": [
    ["Checkout", "Checkout Form", Coins],
    ["Live floor", "Chairs and Live Floor", Scissors],
    ["Walk-in details", "Walk-in Details", UserPlus],
  ],
  "Customer Directory": [
    ["Add customer", "Add Customer", UserPlus],
    ["Book a service", "Book a Service", CalendarDays],
    ["Visit history", "Customer History and Visit Details", Clock3],
  ],
  "Customer History and Visit Details": [
    ["Customer directory", "Customer Directory", Users],
    ["Rebook customer", "Book a Service", CalendarDays],
    ["Appointment history", "Bookings and Appointments", Clock3],
  ],
  "Walk-in and Visit Check-in": [
    ["Assign service", "Assign Services and Chair", Scissors],
    ["Live floor", "Chairs and Live Floor", LayoutDashboard],
    ["Customer directory", "Customer Directory", Users],
  ],
  "Appointments and Reminders": [
    ["Bookings", "Bookings and Appointments", CalendarDays],
    ["New booking", "Book a Service", Plus],
    ["Appointment actions", "Appointment Actions", Check],
  ],
  "Walk-in Details": [
    ["New check-in", "Walk-in and Visit Check-in", UserPlus],
    ["Assign service", "Assign Services and Chair", Scissors],
    ["Active tickets", "Service Ticket and Checkout", Coins],
  ],
  "Checkout Form": [
    ["Active tickets", "Service Ticket and Checkout", Coins],
    ["Live floor", "Chairs and Live Floor", Scissors],
    ["Appointments", "Bookings and Appointments", CalendarDays],
  ],
  "Employee Directory": [
    ["Add employee", "Employee Form", UserPlus],
    ["Attendance", "Attendance Register", CalendarDays],
    ["Shift schedule", "Shifts and Work Schedule", Clock3],
    ["Leave requests", "Leaves and Availability", Leaf],
  ],
  "Employee Profile": [
    ["Employee directory", "Employee Directory", Users],
    ["Attendance register", "Attendance Register", CalendarDays],
    ["Salary history", "Fixed Salary and Payment History", Coins],
  ],
  "Attendance Register": [
    ["Record attendance", "Attendance Form", CalendarDays],
    ["Employee directory", "Employee Directory", Users],
    ["Leave requests", "Leaves and Availability", Leaf],
  ],
  "Leaves and Availability": [
    ["Request leave", "Leave Form", CalendarDays],
    ["Shift schedule", "Shifts and Work Schedule", Clock3],
    ["Attendance", "Attendance Register", Users],
  ],
  "Shifts and Work Schedule": [
    ["Create shift", "Shift Form", Plus],
    ["Attendance register", "Attendance Register", CalendarDays],
    ["Leave requests", "Leaves and Availability", Leaf],
  ],
  "Fixed Salary and Payment History": [
    ["Record payment", "Salary Payment Form", Coins],
    ["Update salary", "Update Salary Form", Plus],
    ["Employee directory", "Employee Directory", Users],
  ],
  "Service Catalog": [
    ["Create service", "Create Service", Plus],
    ["Products", "Inventory Products", BriefcaseBusiness],
    ["Inventory alerts", "Inventory Overview and Alerts", Search],
  ],
  "Inventory Products": [
    ["Add product", "Product Form", Plus],
    ["Receive stock", "Receive Stock Form", Coins],
    ["Stock history", "Stock History", Clock3],
    ["Low-stock alerts", "Inventory Overview and Alerts", Search],
  ],
  "Product Detail": [
    ["Receive stock", "Receive Stock Form", Plus],
    ["Correct stock", "Stock Correction Form", Check],
    ["Stock history", "Stock History", Clock3],
  ],
  "Stock History": [
    ["Products", "Inventory Products", BriefcaseBusiness],
    ["Receive stock", "Receive Stock Form", Plus],
    ["Stock corrections", "Stock Corrections", Check],
  ],
  "Inventory Overview and Alerts": [
    ["Products", "Inventory Products", BriefcaseBusiness],
    ["Receive stock", "Receive Stock Form", Plus],
    ["Stock history", "Stock History", Clock3],
  ],
  "Stock Corrections": [
    ["New correction", "Stock Correction Form", Plus],
    ["Products", "Inventory Products", BriefcaseBusiness],
    ["Stock history", "Stock History", Clock3],
  ],
  "Finance Overview": [
    ["Daily closing", "Daily Closing", CalendarDays],
    ["Expenses", "Expenses Register", Coins],
    ["Sales report", "Sales and Collections Report", BriefcaseBusiness],
    ["Financial reports", "Financial and Inventory Reports", BarChart3],
  ],
  "Daily Closing": [
    ["Close day", "Close Day Form", Check],
    ["Opening float", "Opening Float Form", Coins],
    ["Previous close", "Previous Close Detail", Clock3],
  ],
  "Expenses Register": [
    ["Add expense", "Expense Form", Plus],
    ["Finance overview", "Finance Overview", Coins],
    ["Sales report", "Sales and Collections Report", BriefcaseBusiness],
  ],
  "Sales and Collections Report": [
    ["Finance overview", "Finance Overview", Coins],
    ["Daily closing", "Daily Closing", CalendarDays],
    ["Service report", "Service and Employee Reports", Users],
  ],
  "Financial and Inventory Reports": [
    ["Sales report", "Sales and Collections Report", BriefcaseBusiness],
    ["Finance overview", "Finance Overview", Coins],
    ["Service report", "Service and Employee Reports", Users],
  ],
  "Service and Employee Reports": [
    ["Sales report", "Sales and Collections Report", BriefcaseBusiness],
    ["Finance overview", "Finance Overview", Coins],
    ["Employee directory", "Employee Directory", Users],
  ],
  "Salon Profile": [
    ["Edit salon profile", "Salon Profile Edit Form", Settings],
    ["Opening hours", "Opening Hours", Clock3],
    ["Holidays and closures", "Holidays and Closures", CalendarDays],
  ],
  "Chairs Management": [
    ["Add chair", "Chair Form", Plus],
    ["Opening hours", "Opening Hours", Clock3],
    ["Holiday closures", "Holidays and Closures", CalendarDays],
  ],
  "Opening Hours": [
    ["Edit hours", "Opening Hours Form", Clock3],
    ["Holidays and closures", "Holidays and Closures", CalendarDays],
    ["Salon profile", "Salon Profile", Settings],
  ],
  "Holidays and Closures": [
    ["Add closure", "Holiday Form", Plus],
    ["Opening hours", "Opening Hours", Clock3],
    ["Salon profile", "Salon Profile", Settings],
  ],
  "My Profile": [
    ["Change password", "Change Password", Shield],
    ["Salon profile", "Salon Profile", BriefcaseBusiness],
    ["Subscription", "Subscription Details", Coins],
  ],
  "Subscription Details": [
    ["Salon profile", "Salon Profile", BriefcaseBusiness],
    ["My profile", "My Profile", Users],
    ["Opening hours", "Opening Hours", Clock3],
  ],
  "Platform Dashboard": [
    ["Registered salons", "Registered Salons", BriefcaseBusiness],
    ["Create salon", "Create Salon and Assign Package", Plus],
    ["Create salon admin", "Create Salon Admin", UserPlus],
  ],
  "Registered Salons": [
    ["Salon details", "Salon Details", BriefcaseBusiness],
    ["Renew subscription", "Renew Subscription and Change Package", CalendarDays],
    ["Create salon", "Create Salon and Assign Package", Plus],
  ],
  "Salon Details": [
    ["Registered salons", "Registered Salons", BriefcaseBusiness],
    ["Renew subscription", "Renew Subscription and Change Package", CalendarDays],
    ["Create salon admin", "Create Salon Admin", UserPlus],
  ],
  "Renew Subscription and Change Package": [
    ["Salon details", "Salon Details", BriefcaseBusiness],
    ["Registered salons", "Registered Salons", Search],
    ["Platform dashboard", "Platform Dashboard", LayoutDashboard],
  ],
};

export function AppShell({ children }) {
  const location = useLocation();
  const activeScreen = screens.find((screen) => screen.route === location.pathname);
  const activeCategory = activeScreen?.category;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState(activeCategory ?? "");
  useEffect(() => setExpandedCategory(activeCategory ?? ""), [activeCategory]);
  const groups = useMemo(() => {
    const grouped = new Map();
    for (const screen of screens) {
      if (!grouped.has(screen.category)) grouped.set(screen.category, []);
      grouped.get(screen.category).push(screen);
    }
    return [...grouped.entries()];
  }, []);
  const openCategory = expandedCategory;
  const shortcutDefinitionsForScreen = screenShortcutDefinitions[activeScreen?.title]
    || shortcutDefinitions[activeCategory]
    || [];
  const shortcuts = shortcutDefinitionsForScreen
    .map(([label, targetTitle, Icon]) => {
      const screen = groups.find(([category]) => category === activeCategory)?.[1]
        .find((item) => item.title === targetTitle);
      return screen ? { ...screen, label, Icon } : null;
    })
    .filter(Boolean);

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <NavLink className="brand" to="/" onClick={() => setSidebarOpen(false)}>
          <span className="brand-mark"><Scissors size={25} strokeWidth={1.8} /></span>
          <span>Salon<span className="brand-accent">OS</span></span>
        </NavLink>
        <div className="workspace-chip"><span className="workspace-dot" /> Brandish Salon <ChevronDown size={14} /></div>
        <nav className="side-nav" aria-label="Main navigation">
          {groups.map(([category, items]) => {
            const Icon = categoryIcons[category] || CalendarDays;
            const open = openCategory === category;
            return (
              <section className={`nav-group ${open ? "nav-group-active" : ""}`} key={category}>
                <button className="nav-group-heading" type="button" aria-expanded={open} onClick={() => setExpandedCategory(open ? "" : category)}>
                  <Icon size={17} />
                  <span>{category}</span>
                  <ChevronDown className={open ? "chevron-open" : ""} size={14} />
                </button>
                {open && <div className="nav-group-links">
                  {items.map((item) => (
                    <NavLink
                      key={item.route}
                      to={item.route}
                      className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}
                      onClick={() => { setSidebarOpen(false); setExpandedCategory(category); }}
                    >
                      <span className="nav-link-dot" />
                      {item.title}
                    </NavLink>
                  ))}
                </div>}
              </section>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <div className="avatar avatar-small">AK</div>
          <div><strong>Ayesha Khan</strong><span>Salon administrator</span></div>
          <button className="icon-button sidebar-exit" aria-label="Sign in" title="Sign in" onClick={() => { window.location.href = "/login"; }}>↗</button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
          <div className="breadcrumbs"><span>{activeCategory || "SalonOS"}</span><b>/</b><strong>{activeScreen?.title || "Workspace"}</strong></div>
          <div className="topbar-actions">
            <label className="global-search"><Search size={16} /><input placeholder="Search anything..." aria-label="Search anything" /></label>
            <button className="icon-button date-button" aria-label="Calendar"><CalendarDays size={18} /></button>
            <button className="profile-button" aria-label="Ayesha Khan profile"><span className="avatar">AK</span><span className="profile-name">Ayesha Khan</span><ChevronDown size={14} /></button>
          </div>
        </header>
        {shortcuts.length > 0 && <section className="quick-actions" aria-label="Quick actions">
          <div className="quick-actions-heading">
            <div><Zap size={17} /><strong>Quick Actions</strong></div>
            <span>Useful tasks for {activeScreen?.title || activeCategory}</span>
          </div>
          <div className="quick-actions-list">
            {shortcuts.map(({ route, label, Icon }) => (
              <NavLink className="quick-action" key={route} to={route} onClick={() => setExpandedCategory(activeCategory)}>
                <Icon size={19} /><span>{label}</span><ChevronDown className="quick-action-arrow" size={15} />
              </NavLink>
            ))}
          </div>
        </section>}
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}
