import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { AdminFeedback, AdminPage } from "../../../components/admin/AdminPage";
import { orderService } from "../../../services/orderService";
import { formatCurrency } from "../../../utils/formatCurrency";
import useToast from "../../../hooks/useToast";

export default function OrderDetails() {
  const { id } = useParams();
  const { notify } = useToast();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState("loading");
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    orderService.getById(id)
      .then((data) => {
        setOrder(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, [id]);

  async function handleStatusChange(newStatus) {
    setIsUpdating(true);
    try {
      const updated = await orderService.updateStatus(id, newStatus);
      setOrder(updated);
      notify({
        type: "success",
        title: "Status Updated",
        message: `Order status changed to ${newStatus.replace('_', ' ')}`
      });
    } catch (err) {
      notify({
        type: "error",
        title: "Update Failed",
        message: err.message || "Failed to update order status."
      });
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <AdminPage eyebrow="Sales" title={`Order Details`} actions={<Link className="btn btn-secondary" to="/admin/orders">Back to list</Link>}>
      {status === "loading" && <AdminFeedback>Loading order details...</AdminFeedback>}
      {status === "error" && <AdminFeedback type="error">Could not retrieve order details from the backend.</AdminFeedback>}

      {status === "ready" && order && (
        <div className="admin-split-layout" style={{ display: "grid", gridTemplateColumns: "1.3fr 0.7fr", gap: "24px", alignItems: "start" }}>
          
          {/* Left Pane - Order Summary & Items */}
          <div style={{ display: "grid", gap: "20px" }}>
            <div className="admin-panel" style={{ padding: "20px", background: "white", border: "1px solid var(--line)", borderRadius: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--line)", paddingBottom: "12px", marginBottom: "16px" }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.2rem" }}>Order {order.id}</h3>
                  <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>Placed on {new Date(order.createdAt).toLocaleString()}</span>
                </div>
                <span className={`status-badge status-${order.status.toLowerCase()}`}>
                  {order.status.replace('_', ' ')}
                </span>
              </div>

              <h4 style={{ margin: "0 0 12px 0" }}>Order Items</h4>
              <div className="table-wrap" style={{ marginBottom: "20px" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid var(--line)" }}>
                      <th style={{ textAlign: "left", padding: "8px" }}>Item</th>
                      <th style={{ textAlign: "center", padding: "8px" }}>Price</th>
                      <th style={{ textAlign: "center", padding: "8px" }}>Qty</th>
                      <th style={{ textAlign: "right", padding: "8px" }}>Line Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items?.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid var(--line)" }}>
                        <td style={{ padding: "10px 8px" }}>
                          <strong>{item.name}</strong>
                          <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>Product ID: {item.productId}</div>
                        </td>
                        <td style={{ textAlign: "center", padding: "10px 8px" }}>{formatCurrency(item.price)}</td>
                        <td style={{ textAlign: "center", padding: "10px 8px" }}>{item.quantity}</td>
                        <td style={{ textAlign: "right", padding: "10px 8px" }}>{formatCurrency(item.lineTotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals Breakdown */}
              <div style={{ display: "grid", justifyContent: "end", textAlign: "right", gap: "8px" }}>
                <div>
                  <span style={{ color: "var(--muted)", marginRight: "16px" }}>Subtotal:</span>
                  <strong>{formatCurrency(order.totals?.subtotal || 0)}</strong>
                </div>
                <div>
                  <span style={{ color: "var(--muted)", marginRight: "16px" }}>Delivery:</span>
                  <strong>{formatCurrency(order.totals?.delivery || 0)}</strong>
                </div>
                <div>
                  <span style={{ color: "var(--muted)", marginRight: "16px" }}>Service Fee:</span>
                  <strong>{formatCurrency(order.totals?.serviceFee || 0)}</strong>
                </div>
                <div style={{ fontSize: "1.25rem", borderTop: "2px solid var(--line)", paddingTop: "8px", marginTop: "8px" }}>
                  <span style={{ marginRight: "16px", fontWeight: "700" }}>Total:</span>
                  <strong style={{ color: "var(--orange-dark)" }}>{formatCurrency(order.totals?.total || 0)}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Right Pane - Customer & Status Update */}
          <div style={{ display: "grid", gap: "20px" }}>
            
            {/* Status Manager */}
            <div className="admin-panel" style={{ padding: "20px", background: "white", border: "1px solid var(--line)", borderRadius: "12px" }}>
              <h4 style={{ margin: "0 0 12px 0" }}>Update Status</h4>
              <select
                value={order.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={isUpdating}
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid var(--line)",
                  background: "var(--surface)",
                  color: "var(--ink)",
                  fontWeight: "700",
                  outline: "none",
                  cursor: "pointer"
                }}
              >
                <option value="pending_payment">Pending Payment</option>
                <option value="paid">Paid</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
              {isUpdating && <small style={{ display: "block", marginTop: "8px", color: "var(--orange)" }}>Updating status on server...</small>}
            </div>

            {/* Customer Details */}
            <div className="admin-panel" style={{ padding: "20px", background: "white", border: "1px solid var(--line)", borderRadius: "12px" }}>
              <h4 style={{ margin: "0 0 12px 0" }}>Customer Profile</h4>
              {order.customer ? (
                <div style={{ display: "grid", gap: "10px", fontSize: "0.9rem" }}>
                  <div>
                    <span style={{ color: "var(--muted)", display: "block", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700" }}>Name</span>
                    <strong>{order.customer.fullName}</strong>
                  </div>
                  <div>
                    <span style={{ color: "var(--muted)", display: "block", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700" }}>Email</span>
                    <strong>{order.customer.email}</strong>
                  </div>
                  <div>
                    <span style={{ color: "var(--muted)", display: "block", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700" }}>Phone</span>
                    <strong>{order.customer.phone}</strong>
                  </div>
                </div>
              ) : (
                <div style={{ color: "var(--muted)" }}>UUID: {order.userId}</div>
              )}
            </div>

            {/* Fulfillment Details */}
            <div className="admin-panel" style={{ padding: "20px", background: "white", border: "1px solid var(--line)", borderRadius: "12px" }}>
              <h4 style={{ margin: "0 0 12px 0" }}>Delivery Location</h4>
              <div style={{ display: "grid", gap: "10px", fontSize: "0.9rem" }}>
                <div>
                  <span style={{ color: "var(--muted)", display: "block", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700" }}>Address</span>
                  <strong>{order.deliveryAddress}</strong>
                </div>
                <div>
                  <span style={{ color: "var(--muted)", display: "block", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700" }}>City</span>
                  <strong>{order.city}</strong>
                </div>
              </div>
            </div>

            {/* Payment & Transaction Info */}
            <div className="admin-panel" style={{ padding: "20px", background: "white", border: "1px solid var(--line)", borderRadius: "12px" }}>
              <h4 style={{ margin: "0 0 12px 0" }}>Payment Context</h4>
              <div style={{ display: "grid", gap: "10px", fontSize: "0.9rem" }}>
                <div>
                  <span style={{ color: "var(--muted)", display: "block", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700" }}>Method</span>
                  <strong style={{ textTransform: "uppercase" }}>{order.paymentMethod}</strong>
                </div>
                {order.notes && (
                  <div>
                    <span style={{ color: "var(--muted)", display: "block", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700" }}>Verification Notes</span>
                    <div style={{ background: "#f3f4f6", padding: "8px", borderRadius: "6px", fontSize: "0.85rem", border: "1px dashed var(--line)", wordBreak: "break-all" }}>
                      {order.notes}
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      )}
    </AdminPage>
  );
}
