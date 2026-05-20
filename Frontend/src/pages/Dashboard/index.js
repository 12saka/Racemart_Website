import {
  Bell,
  CreditCard,
  Heart,
  Moon,
  PackageCheck,
  ShoppingBag,
  Sun,
  Truck,
  UserRound,
  MapPin,
  MessageSquare,
  Search,
  ChevronRight,
  ArrowRight
} from "lucide-react";
import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import MessagePanel from "../../components/common/MessagePanel";
import useAuth from "../../hooks/useAuth";
import useCart from "../../hooks/useCart";
import { getProducts } from "../../services/productService";
import { orderService } from "../../services/orderService";
import { formatCurrency } from "../../utils/formatCurrency";

export default function UserDashboard() {
  const { user } = useAuth();
  const { totals } = useCart();
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("racemart.theme") === "dark");
  const [orders, setOrders] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Search & Filter States
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatus, setOrderStatus] = useState("All");

  useEffect(() => {
    document.body.classList.toggle("customer-dark", darkMode);
    localStorage.setItem("racemart.theme", darkMode ? "dark" : "light");
    return () => document.body.classList.remove("customer-dark");
  }, [darkMode]);

  useEffect(() => {
    orderService.mine()
      .then((data) => {
        setOrders(data);
        if (data.length > 0) {
          setSelectedOrder(data[0]);
        }
      })
      .catch(() => setOrders([]));

    getProducts()
      .then((items) => setRecommended(items.slice(0, 4)))
      .catch(() => setRecommended([]));
  }, []);

  // Filter orders reactively
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchSearch = order.id?.toLowerCase().includes(orderSearch.toLowerCase());
      const matchStatus = orderStatus === "All" || order.status.toLowerCase() === orderStatus.toLowerCase();
      return matchSearch && matchStatus;
    });
  }, [orders, orderSearch, orderStatus]);

  return (
    <section className="customer-dashboard">
      <div className="customer-hero-panel">
        <div className="hero-content">
          <span className="badge-pill">Customer Portal</span>
          <h1>Good to see you, {user.fullName.split(" ")[0]}</h1>
          <p>Track orders, manage your cart, review payments, and continue shopping from one clean workspace.</p>
        </div>
        <div className="hero-actions">
          <button className="theme-toggle" onClick={() => setDarkMode((value) => !value)}>
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            {darkMode ? "Light Mode" : "Dark Mode"}
          </button>
        </div>
      </div>

      <div className="customer-dashboard-layout">
        <aside className="customer-sidebar">
          <div className="sidebar-card profile-card-widget">
            <div className="profile-header">
              <div className="profile-avatar">
                <UserRound size={32} />
              </div>
              <div className="profile-info">
                <span>Welcome back</span>
                <strong>{user.fullName}</strong>
                <small>{user.email}</small>
              </div>
            </div>
          </div>

          <div className="sidebar-card quick-actions-widget">
            <h3>Quick Actions</h3>
            <div className="action-links">
              <Link to="/shop" className="action-link">
                <ShoppingBag size={18} />
                <span>Continue Shopping</span>
                <ChevronRight size={16} className="action-chevron" />
              </Link>
              <Link to="/cart" className="action-link">
                <CreditCard size={18} />
                <span>View My Cart ({totals.count} items)</span>
                <ChevronRight size={16} className="action-chevron" />
              </Link>
              <Link to="/profile" className="action-link">
                <MapPin size={18} />
                <span>Manage Addresses</span>
                <ChevronRight size={16} className="action-chevron" />
              </Link>
              <a href="#support" className="action-link" onClick={(e) => {
                e.preventDefault();
                document.querySelector('.message-panel')?.scrollIntoView({ behavior: 'smooth' });
              }}>
                <MessageSquare size={18} />
                <span>Contact Support</span>
                <ChevronRight size={16} className="action-chevron" />
              </a>
            </div>
          </div>
        </aside>

        <main className="customer-main-content">
          <div className="customer-metrics">
            <article className="metric-card active-orders">
              <div className="metric-icon-wrap"><ShoppingBag size={22} /></div>
              <div>
                <span>Active Orders</span>
                <strong>{orders.length}</strong>
              </div>
            </article>
            <article className="metric-card cart-value">
              <div className="metric-icon-wrap"><CreditCard size={22} /></div>
              <div>
                <span>Cart Value</span>
                <strong>{formatCurrency(totals.total)}</strong>
              </div>
            </article>
            <article className="metric-card saved-items">
              <div className="metric-icon-wrap"><Heart size={22} /></div>
              <div>
                <span>Saved Items</span>
                <strong>0</strong>
              </div>
            </article>
            <article className="metric-card alerts">
              <div className="metric-icon-wrap"><Bell size={22} /></div>
              <div>
                <span>Alerts</span>
                <strong>2</strong>
              </div>
            </article>
          </div>

          <div className="customer-panels-grid">
            <section className="customer-panel orders-panel">
              <div className="panel-title" style={{ display: "flex", flexDirection: "column", gap: "10px", alignItems: "stretch", width: "100%" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h2>Recent Orders</h2>
                  <Link to="/cart" style={{ color: "var(--orange)", fontWeight: "700", textDecoration: "none", fontSize: "0.85rem" }}>View Cart</Link>
                </div>
                
                {/* Search & Status Bar for Easy Navigation */}
                <div className="orders-filter-bar" style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
                  <div style={{ position: "relative", flex: 1 }}>
                    <Search size={14} style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }} />
                    <input
                      type="text"
                      placeholder="Search order ID..."
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      style={{ width: "100%", padding: "8px 10px 8px 30px", borderRadius: "8px", border: "1px solid var(--line)", fontSize: "0.8rem", background: "var(--bg-card)" }}
                    />
                  </div>
                  <select
                    value={orderStatus}
                    onChange={(e) => setOrderStatus(e.target.value)}
                    style={{ padding: "8px 10px", borderRadius: "8px", border: "1px solid var(--line)", fontSize: "0.8rem", background: "var(--bg-card)", color: "var(--ink)" }}
                  >
                    <option value="All">All Status</option>
                    <option value="pending_payment">Unpaid</option>
                    <option value="paid">Paid</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                  </select>
                </div>
              </div>

              <div className="orders-list" style={{ marginTop: "12px" }}>
                {filteredOrders.map((order) => (
                  <div
                    className={`order-row ${selectedOrder?.id === order.id ? 'selected' : ''}`}
                    key={order.id}
                    onClick={() => setSelectedOrder(order)}
                    style={{ transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)" }}
                  >
                    <PackageCheck size={20} />
                    <div className="order-details-summary">
                      <strong>{order.id.slice(0, 18)}...</strong>
                      <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="order-status-total">
                      <span className={`status-badge status-${order.status.toLowerCase()}`}>{order.status.replace('_', ' ')}</span>
                      <b>{formatCurrency(order.totals?.total || 0)}</b>
                    </div>
                  </div>
                ))}
                {filteredOrders.length === 0 && (
                  <div className="empty-orders-state" style={{ textAlign: "center", padding: "30px 10px" }}>
                    <PackageCheck size={36} className="muted-icon" style={{ opacity: 0.5, marginBottom: "8px" }} />
                    <p style={{ fontSize: "0.85rem", color: "var(--muted)", margin: "0 0 12px" }}>No orders match this query.</p>
                    <button onClick={() => { setOrderSearch(""); setOrderStatus("All"); }} className="btn btn-light btn-sm">Clear Filter</button>
                  </div>
                )}
              </div>
            </section>

            <div className="right-panels-stack">
              <section className="customer-panel delivery-panel">
                <div className="panel-title">
                  <h2>Delivery Tracker</h2>
                  <Truck size={20} />
                </div>
                {selectedOrder ? (
                  <div className="tracker-details">
                    <div className="tracker-header">
                      <p>Tracking Order: <strong className="tracker-id">{selectedOrder.id}</strong></p>
                      {selectedOrder.notes && (
                        <p className="tracker-ref-code">{selectedOrder.notes}</p>
                      )}
                    </div>
                    <div className="delivery-progress-timeline">
                      <div className={`step-item ${['pending_payment', 'paid', 'shipped', 'delivered'].includes(selectedOrder.status.toLowerCase()) ? 'done' : ''}`}>
                        <span className="dot" />
                        <span className="label">Placed</span>
                      </div>
                      <div className={`step-item ${['paid', 'shipped', 'delivered'].includes(selectedOrder.status.toLowerCase()) ? 'done' : ''}`}>
                        <span className="dot" />
                        <span className="label">Paid</span>
                      </div>
                      <div className={`step-item ${['shipped', 'delivered'].includes(selectedOrder.status.toLowerCase()) ? 'done' : ''}`}>
                        <span className="dot" />
                        <span className="label">Shipped</span>
                      </div>
                      <div className={`step-item ${['delivered'].includes(selectedOrder.status.toLowerCase()) ? 'done' : ''}`}>
                        <span className="dot" />
                        <span className="label">Delivered</span>
                      </div>
                    </div>
                    <p className="delivery-status-note">
                      Current Status: <span className="status-label">{selectedOrder.status.replace('_', ' ')}</span>.
                      {selectedOrder.status.toLowerCase() === 'pending_payment' && ' Awaiting payment transaction confirmation.'}
                      {selectedOrder.status.toLowerCase() === 'paid' && ' Preparing package for dispatch.'}
                      {selectedOrder.status.toLowerCase() === 'shipped' && ' Package is with carrier and in transit.'}
                      {selectedOrder.status.toLowerCase() === 'delivered' && ' Package successfully delivered.'}
                    </p>
                  </div>
                ) : (
                  <div className="tracker-empty">
                    <p>Select an order to view live tracking timeline.</p>
                    <div className="delivery-progress">
                      <span className="done" />
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                )}
              </section>

              <MessagePanel />
            </div>
          </div>

          <section className="customer-panel recommendations-panel-horizontal" style={{ marginTop: "10px" }}>
            <div className="panel-title">
              <h2>Recommended For You</h2>
              <Link to="/shop" style={{ color: "var(--orange)", fontWeight: "700", textDecoration: "none" }}>Shop More</Link>
            </div>
            <div className="recommendations-row">
              {recommended.map((product) => (
                <Link className="mini-product-card" to={`/products/${product.id}`} key={product.id} style={{ display: "flex", flexDirection: "column", textDecoration: "none", transition: "all 0.25s ease" }}>
                  <div style={{ position: "relative", overflow: "hidden", borderRadius: "8px", height: "110px", width: "100%", background: "#f8fafc" }}>
                    <img src={product.image} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "contain", transition: "transform 0.3s ease" }} className="mini-product-img" />
                  </div>
                  <div className="mini-product-info" style={{ marginTop: "8px" }}>
                    <strong style={{ fontSize: "0.85rem", color: "var(--ink)", display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{product.name}</strong>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "4px" }}>
                      <span style={{ fontSize: "0.8rem", color: "var(--orange-dark)", fontWeight: "800" }}>{formatCurrency(product.price)}</span>
                      <span style={{ fontSize: "0.7rem", color: "var(--muted)", display: "inline-flex", alignItems: "center", gap: "2px" }}>
                        View <ArrowRight size={10} />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </main>
      </div>
    </section>
  );
}
