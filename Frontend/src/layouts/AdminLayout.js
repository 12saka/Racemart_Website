import {
  ArrowLeft,
  BarChart3,
  Boxes,
  CreditCard,
  Home,
  LayoutDashboard,
  Menu,
  Package,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Users,
  Truck,
  X
} from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import "./AdminLayout.css";

const navGroups = [
  {
    label: "Overview",
    links: [
      ["Dashboard", "/admin", LayoutDashboard, true],
      ["Analytics", "/admin/analytics", BarChart3]
    ]
  },
  {
    label: "Commerce",
    links: [
      ["Products", "/admin/products", Package],
      ["Add Product", "/admin/products/add", Plus],
      ["Inventory", "/admin/inventory", Boxes],
      ["Orders", "/admin/orders", CreditCard]
    ]
  },
  {
    label: "People",
    links: [
      ["Customers", "/admin/customers", Users],
      ["Suppliers", "/admin/suppliers", Truck]
    ]
  },
  {
    label: "Store",
    links: [
      ["Promotions", "/admin/promotions", ShieldCheck],
      ["Settings", "/admin/settings", Settings]
    ]
  }
];

function getPageTitle(pathname) {
  const flatLinks = navGroups.flatMap((group) => group.links);
  const match = flatLinks
    .filter(([, href]) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b[1].length - a[1].length)[0];
  return match?.[0] || "Admin";
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem("racemart.admin.sidebarCollapsed") === "true"
  );
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const firstName = (user?.fullName || "Admin").split(" ")[0];
  const pageTitle = getPageTitle(location.pathname);

  const handleToggleSidebar = () => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(!sidebarOpen);
    } else {
      const next = !sidebarCollapsed;
      setSidebarCollapsed(next);
      localStorage.setItem("racemart.admin.sidebarCollapsed", String(next));
    }
  };

  return (
    <div className={`admin-layout ${sidebarOpen ? "sidebar-open" : ""} ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
      <button className="admin-sidebar-overlay" aria-label="Close admin menu" onClick={() => setSidebarOpen(false)} />

      <aside className="admin-sidebar">
        <div className="admin-sidebar-head">
          <Link className="brand" to="/">
            <span className="brand-mark">R</span>
            {!sidebarCollapsed && <span>Racemart</span>}
          </Link>
          <button className="admin-tool mobile-only admin-close" aria-label="Close admin menu" onClick={() => setSidebarOpen(false)}>
            <X size={18} />
          </button>
        </div>

        {!sidebarCollapsed && (
          <div className="admin-store-card">
            <span>Store console</span>
            <strong>Racemart Admin</strong>
            <small>Live catalog and orders</small>
          </div>
        )}

        <nav className="admin-nav" aria-label="Admin navigation">
          {navGroups.map((group) => (
            <div className="admin-nav-group" key={group.label}>
              {!sidebarCollapsed && <small>{group.label}</small>}
              {group.links.map(([label, href, Icon, exact]) => (
                <NavLink
                  key={label}
                  to={href}
                  end={Boolean(exact)}
                  onClick={() => setSidebarOpen(false)}
                  title={sidebarCollapsed ? label : ""}
                >
                  <Icon size={18} />
                  {!sidebarCollapsed && <span>{label}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button className="admin-tool" aria-label="Toggle admin menu" onClick={handleToggleSidebar}>
              <Menu size={18} />
            </button>
            <button className="admin-tool" aria-label="Go back" onClick={() => navigate(-1)}>
              <ArrowLeft size={18} />
              {!sidebarCollapsed && <span>Back</span>}
            </button>
            <div className="admin-page-context">
              <span>Workspace</span>
              <strong>{pageTitle}</strong>
            </div>
          </div>

          <div className="admin-topbar-right">
            <Link className="admin-tool" to="/" title="Go to Storefront">
              <Home size={18} />
              {!sidebarCollapsed && <span>Site</span>}
            </Link>
            <button className="admin-search-button" type="button">
              <Search size={18} />
              {!sidebarCollapsed && <span>Search admin</span>}
            </button>
            <span className="admin-date">{new Date().toLocaleDateString()}</span>
            <Link className="admin-profile-summary" to="/profile">
              <div>
                <strong>{firstName}</strong>
                <small>{user?.role || "admin"}</small>
              </div>
              <div className="admin-avatar">{firstName.charAt(0).toUpperCase()}</div>
            </Link>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
}
