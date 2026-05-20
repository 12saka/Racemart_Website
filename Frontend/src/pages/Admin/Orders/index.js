import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Plus, X, Trash2 } from "lucide-react";
import { AdminEmptyRow, AdminFeedback, AdminPage } from "../../../components/admin/AdminPage";
import { orderService } from "../../../services/orderService";
import { getUsers } from "../../../services/userService";
import { getProducts } from "../../../services/productService";
import { formatCurrency } from "../../../utils/formatCurrency";
import useToast from "../../../hooks/useToast";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("loading");
  const { notify } = useToast();

  // Filtering states
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [itemQuantity, setItemQuantity] = useState(1);
  const [itemsList, setItemsList] = useState([]);
  const [orderNotes, setOrderNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchOrders = () => {
    setStatus("loading");
    orderService.all()
      .then((items) => {
        setOrders(items);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  };

  useEffect(() => {
    fetchOrders();
    getUsers().then(setCustomers).catch(() => {});
    getProducts().then(setProducts).catch(() => {});
  }, []);

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!selectedProduct) {
      notify({ type: "error", title: "Selection Error", message: "Please select a product first." });
      return;
    }
    const productObj = products.find((p) => p.id === selectedProduct);
    if (!productObj) return;

    // Check if product is already in itemsList
    const existingIndex = itemsList.findIndex((item) => item.productId === selectedProduct);
    if (existingIndex > -1) {
      const updated = [...itemsList];
      updated[existingIndex].quantity += Number(itemQuantity);
      setItemsList(updated);
    } else {
      setItemsList([...itemsList, {
        productId: selectedProduct,
        name: productObj.name,
        price: productObj.price,
        quantity: Number(itemQuantity)
      }]);
    }
    // Reset product selection
    setSelectedProduct("");
    setItemQuantity(1);
  };

  const handleRemoveItem = (index) => {
    const updated = itemsList.filter((_, idx) => idx !== index);
    setItemsList(updated);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!selectedCustomer) {
      notify({ type: "error", title: "Validation Error", message: "Please select a customer." });
      return;
    }
    if (itemsList.length === 0) {
      notify({ type: "error", title: "Validation Error", message: "Please add at least one product." });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        userId: selectedCustomer,
        items: itemsList.map((item) => ({
          productId: item.productId,
          quantity: item.quantity
        })),
        notes: orderNotes || null
      };

      await orderService.createAdmin(payload);
      notify({
        type: "success",
        title: "Success",
        message: "Manual order created successfully."
      });
      setShowModal(false);
      // Reset form fields
      setSelectedCustomer("");
      setItemsList([]);
      setOrderNotes("");
      fetchOrders();
    } catch (error) {
      notify({
        type: "error",
        title: "Order Failed",
        message: error.message || "Failed to place manual order."
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Filter orders reactively in frontend
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchLower = search.toLowerCase();
      const matchesSearch = order.id?.toLowerCase().includes(searchLower) ||
                            order.customer?.fullName?.toLowerCase().includes(searchLower) ||
                            order.customer?.email?.toLowerCase().includes(searchLower);
      
      const matchesStatus = selectedStatus === "All" || order.status.toLowerCase() === selectedStatus.toLowerCase();
      
      return matchesSearch && matchesStatus;
    });
  }, [orders, search, selectedStatus]);

  const actions = (
    <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
      <Plus size={16} />
      <span>Create Order</span>
    </button>
  );

  return (
    <AdminPage eyebrow="Sales" title="Orders" actions={actions}>
      {status === "loading" && <AdminFeedback>Loading orders...</AdminFeedback>}
      {status === "error" && <AdminFeedback type="error">Could not load orders. Check your admin session.</AdminFeedback>}

      {/* Orders Filter Toolbar */}
      <div className="admin-toolbar" style={{ display: "flex", gap: "16px", marginBottom: "20px", flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Search by order ID, customer name, email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="admin-search-input"
          style={{ padding: "8px 12px", borderRadius: "6px", border: "1px solid var(--line)", flex: 1, minWidth: "250px" }}
        />
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="admin-category-select"
          style={{ padding: "8px 12px", borderRadius: "6px", border: "1px solid var(--line)", minWidth: "180px" }}
        >
          <option value="All">All Statuses</option>
          <option value="pending_payment">Pending Payment</option>
          <option value="paid">Paid</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Status</th>
              <th>Items Count</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => (
              <tr key={order.id}>
                <td>
                  <strong style={{ color: "var(--orange-dark)" }}>{order.id}</strong>
                </td>
                <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                <td>
                  {order.customer ? (
                    <div>
                      <strong>{order.customer.fullName}</strong>
                      <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{order.customer.email}</div>
                    </div>
                  ) : (
                    <span style={{ color: "var(--muted)" }}>{order.userId?.slice(0, 8)}...</span>
                  )}
                </td>
                <td><strong>{formatCurrency(order.totals?.total || 0)}</strong></td>
                <td>
                  <span className={`status-badge status-${order.status.toLowerCase()}`}>
                    {order.status.replace('_', ' ')}
                  </span>
                </td>
                <td>{order.items?.length || 0} items</td>
                <td style={{ textAlign: "right" }}>
                  <Link className="btn btn-sm btn-secondary" to={`/admin/orders/${order.id}`}>
                    View Details
                  </Link>
                </td>
              </tr>
            ))}
            {status === "ready" && filteredOrders.length === 0 && (
              <AdminEmptyRow colSpan={7} message="No orders found matching filters." />
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-content wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Place Manual Order</h2>
              <button className="modal-close-btn" aria-label="Close" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handlePlaceOrder} className="admin-form" style={{ display: "flex", flexDirection: "column", gap: "20px", padding: 0, border: "none", background: "none" }}>
              <div className="form-group">
                <label style={{ display: "block", marginBottom: "6px", fontSize: "0.85rem", color: "#64748b" }}>Select Customer *</label>
                <select
                  required
                  value={selectedCustomer}
                  onChange={(e) => setSelectedCustomer(e.target.value)}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#f8fafc", color: "#0f172a" }}
                >
                  <option value="">-- Choose Registered Customer --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.fullName} ({c.email})</option>
                  ))}
                </select>
              </div>

              <div style={{ border: "1px solid #e2e8f0", borderRadius: "10px", padding: "16px", background: "#f8fafc" }}>
                <h3 style={{ fontSize: "0.95rem", fontWeight: "600", color: "#334155", margin: "0 0 12px" }}>Order Items builder</h3>
                
                <div style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
                  <select
                    value={selectedProduct}
                    onChange={(e) => setSelectedProduct(e.target.value)}
                    style={{ flex: 1, padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1", background: "white", color: "#0f172a" }}
                  >
                    <option value="">-- Choose Product --</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} - {formatCurrency(p.price)} (Stock: {p.stock})</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={itemQuantity}
                    onChange={(e) => setItemQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    style={{ width: "70px", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1", background: "white", color: "#0f172a" }}
                  />
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddItem}>
                    Add Item
                  </button>
                </div>

                {itemsList.length > 0 ? (
                  <table style={{ width: "100%", fontSize: "0.85rem", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
                        <th style={{ textAlign: "left", padding: "6px 0" }}>Product</th>
                        <th style={{ textAlign: "right", padding: "6px 0" }}>Price</th>
                        <th style={{ textAlign: "center", padding: "6px 0" }}>Qty</th>
                        <th style={{ textAlign: "right", padding: "6px 0" }}>Total</th>
                        <th style={{ textAlign: "right", padding: "6px 0" }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {itemsList.map((item, idx) => (
                        <tr key={item.productId} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "8px 0" }}>{item.name}</td>
                          <td style={{ textAlign: "right", padding: "8px 0" }}>{formatCurrency(item.price)}</td>
                          <td style={{ textAlign: "center", padding: "8px 0" }}>{item.quantity}</td>
                          <td style={{ textAlign: "right", padding: "8px 0" }}>{formatCurrency(item.price * item.quantity)}</td>
                          <td style={{ textAlign: "right", padding: "8px 0" }}>
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(idx)}
                              style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", display: "inline-flex", padding: "4px" }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                      <tr style={{ fontWeight: "700" }}>
                        <td colSpan="3" style={{ padding: "10px 0 0" }}>Order Estimate Total</td>
                        <td style={{ textAlign: "right", padding: "10px 0 0" }}>
                          {formatCurrency(itemsList.reduce((sum, item) => sum + item.price * item.quantity, 0))}
                        </td>
                        <td />
                      </tr>
                    </tbody>
                  </table>
                ) : (
                  <p style={{ fontSize: "0.85rem", color: "#64748b", margin: 0, textAlign: "center" }}>No items added to this manual order yet.</p>
                )}
              </div>

              <div className="form-group">
                <label style={{ display: "block", marginBottom: "6px", fontSize: "0.85rem", color: "#64748b" }}>Order Notes / Reference</label>
                <textarea
                  placeholder="e.g. Mpesa reference code or custom shipping address details"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  rows={2}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#f8fafc", color: "#0f172a", resize: "none" }}
                />
              </div>

              <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end", marginTop: "12px" }}>
                <button type="button" className="btn btn-light btn-sm" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                  {submitting ? "Placing..." : "Place Order"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminPage>
  );
}
