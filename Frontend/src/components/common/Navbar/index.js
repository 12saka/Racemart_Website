import { ArrowLeft, Heart, LayoutDashboard, Menu, ShieldCheck, ShoppingCart, UserRound } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { BRAND } from "../../../app/config/constants";
import useAuth from "../../../hooks/useAuth";
import useCart from "../../../hooks/useCart";
import SearchBar from "../SearchBar";

export default function Navbar({ search, setSearch }) {
  const { totals } = useCart();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  function submitSearch(event) {
    event.preventDefault();
    navigate(`/?q=${encodeURIComponent(search)}`);
  }

  return (
    <header className="site-header">
      <div className="top-strip">
        <span>Sell on Racemart</span>
        <span>Track orders</span>
        <span>Help center</span>
      </div>
      <nav className="navbar">
        <Link className="brand" to="/">
          <span className="brand-mark">R</span>
          <span>{BRAND.name}</span>
        </Link>
        <button className="back-button" type="button" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
          <span>Back</span>
        </button>
        <button className="icon-button mobile-menu" aria-label="Open menu">
          <Menu size={22} />
        </button>
        <SearchBar value={search} onChange={setSearch} onSubmit={submitSearch} />
        <div className="nav-actions">
          <NavLink to="/dashboard" className="nav-action nav-button" end>
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/wishlist" className="nav-action nav-button">
            <Heart size={20} />
            <span>Wishlist</span>
          </NavLink>
          <NavLink to="/cart" className="nav-action nav-button">
            <ShoppingCart size={20} />
            <span>Cart</span>
            {totals.count > 0 && <strong>{totals.count}</strong>}
          </NavLink>
          {isAuthenticated ? (
            <>
              {isAdmin && (
                <NavLink to="/admin" className="nav-action nav-button admin-nav-button">
                  <ShieldCheck size={19} />
                  <span>Admin Panel</span>
                </NavLink>
              )}
              <Link to="/profile" className="profile-chip" title={`${user?.fullName || "User"} - ${user?.role || "customer"}`}>
                <span className="profile-chip-avatar">{(user?.fullName || "U").charAt(0).toUpperCase()}</span>
                <span className="profile-chip-copy">
                  <b>{(user?.fullName || "User").split(" ")[0]}</b>
                  <small>{user?.role || "customer"}</small>
                </span>
              </Link>
            </>
          ) : (
            <NavLink to="/login" className="nav-action nav-button">
              <UserRound size={20} />
              <span>Login</span>
            </NavLink>
          )}
        </div>
      </nav>
    </header>
  );
}
