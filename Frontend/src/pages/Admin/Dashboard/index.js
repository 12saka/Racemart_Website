import { CreditCard, Eye, Package, ShoppingBag, TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import useAuth from "../../../hooks/useAuth";
import { orderService } from "../../../services/orderService";
import { getProducts } from "../../../services/productService";
import { getUsers } from "../../../services/userService";
import { formatCurrency } from "../../../utils/formatCurrency";

export default function Dashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    Promise.all([getProducts(), orderService.all(), getUsers()])
      .then(([nextProducts, nextOrders, nextUsers]) => {
        setProducts(nextProducts);
        setOrders(nextOrders);
        setUsers(nextUsers);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  const summary = useMemo(() => {
    const revenue = orders.reduce((sum, order) => sum + (order.totals?.total || 0), 0);
    const itemsSold = orders.reduce(
      (sum, order) => sum + (order.items || []).reduce((itemSum, item) => itemSum + item.quantity, 0),
      0
    );
    const lowStock = products.filter((product) => product.stock <= 10).length;
    const conversion = users.length ? Math.round((orders.length / users.length) * 100) : 0;
    return { revenue, itemsSold, lowStock, conversion };
  }, [orders, products, users]);

  const categoryRows = useMemo(() => {
    const counts = products.reduce((map, product) => {
      map[product.category] = (map[product.category] || 0) + 1;
      return map;
    }, {});
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3);
  }, [products]);

  const stats = [
    ["New Orders", orders.length, "Live", ShoppingBag],
    ["Earnings", formatCurrency(summary.revenue), "Live", CreditCard],
    ["Low Stock", summary.lowStock, "Watch", TrendingDown],
    ["Conversion Rate", `${summary.conversion}%`, "Orders/users", TrendingUp]
  ];

  return (
    <section className="admin-page admin-dashboard-dark">
      <div className="admin-welcome">
        <div>
          <h1>Good afternoon {user?.fullName?.split(" ")[0] || "Admin"}</h1>
          <p>{status === "loading" ? "Loading live store data..." : "Here is what's happening with your store."}</p>
        </div>
        <button className="admin-report-button">View Full Report</button>
      </div>
      {status === "error" && (
        <div className="admin-feedback error">
          Could not load every admin metric. Check that the backend is running and your admin session is valid.
        </div>
      )}

      <div className="admin-analytics-grid">
        <section className="admin-chart-card large">
          <div className="chart-card-header">
            <div>
              <strong>{summary.itemsSold}</strong>
              <span>Items sold from live orders</span>
            </div>
            <em>{orders.length} orders</em>
          </div>
          <div className="line-chart">
            <svg viewBox="0 0 700 260" preserveAspectRatio="none">
              <polyline points="0,168 42,148 84,92 126,116 168,158 210,138 252,72 294,144 336,158 378,112 420,170 462,132 504,70 546,118 588,176 630,84 700,154" />
              <polyline className="cyan" points="0,206 42,192 84,176 126,188 168,172 210,198 252,186 294,166 336,212 378,178 420,192 462,184 504,202 546,170 588,184 630,194 700,182" />
            </svg>
          </div>
          <div className="chart-legend"><span /> Orders <span className="cyan-dot" /> Stock</div>
        </section>

        <section className="admin-side-stack">
          <article className="admin-mini-card">
            <h3>Products by Category</h3>
            {(categoryRows.length ? categoryRows : [["No category", 0]]).map(([category, count], index) => {
              const Icon = [Package, ShoppingBag, Eye][index] || Package;
              return <div key={category}><Icon size={18} /><strong>{count}</strong><span>{category}</span><em>Live</em></div>;
            })}
          </article>
          <article className="admin-mini-card">
            <h3>Customer Rate</h3>
            <div className="rate-row"><strong>{users.length}</strong><span>Total users</span><strong>{orders.length}</strong><span>Orders</span></div>
          </article>
        </section>

        <section className="admin-stat-row">
          {stats.map(([label, value, change, Icon]) => (
            <article className="stat-card dark" key={label}>
              <Icon size={20} />
              <span>{label}</span>
              <strong>{value}</strong>
              <em>{change}</em>
            </article>
          ))}
        </section>

        <section className="admin-table-card">
          <h2>Top Products</h2>
          <table>
            <thead><tr><th>Product</th><th>Status</th><th>Price</th><th>Stock</th><th>Category</th></tr></thead>
            <tbody>
              {products.slice(0, 5).map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td><span className={product.stock <= 10 ? "change-bad" : "change-good"}>{product.stock <= 10 ? "Low" : "OK"}</span></td>
                  <td>{formatCurrency(product.price)}</td>
                  <td>{product.stock}</td>
                  <td>{product.category}</td>
                </tr>
              ))}
              {products.length === 0 && <tr><td colSpan="5">No products found.</td></tr>}
            </tbody>
          </table>
        </section>

        <section className="admin-country-card">
          <div className="chart-card-header">
            <div>
              <strong>{formatCurrency(summary.revenue)}</strong>
              <span>Total revenue</span>
            </div>
            <button>View Statistics</button>
          </div>
          <div className="country-bars">
            {[88, 78, 64, 46, 35].map((height, index) => (
              <span key={height} style={{ height: `${height}%` }} className={`bar-${index}`} />
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
