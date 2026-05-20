import { Tag, BadgePercent, Trash2, ToggleLeft, ToggleRight, Check } from "lucide-react";
import { useState } from "react";
import { AdminPage } from "../../../components/admin/AdminPage";
import useToast from "../../../hooks/useToast";
import { formatCurrency } from "../../../utils/formatCurrency";

export default function Promotions() {
  const { notify } = useToast();
  
  // Dynamic coupon list state (initialized with 2 presets)
  const [coupons, setCoupons] = useState([
    { code: "RACE15", type: "percent", value: 15, minOrder: 2000, expiry: "2026-12-31", active: true },
    { code: "KICKSTART500", type: "flat", value: 500, minOrder: 5000, expiry: "2026-08-15", active: false }
  ]);

  // Form states
  const [code, setCode] = useState("");
  const [type, setType] = useState("percent");
  const [value, setValue] = useState("");
  const [minOrder, setMinOrder] = useState("");
  const [expiry, setExpiry] = useState("");

  function handleCreateCoupon(e) {
    e.preventDefault();
    
    if (!code.trim()) return;

    // Check if coupon code already exists
    if (coupons.some((c) => c.code.toUpperCase() === code.toUpperCase().trim())) {
      notify({
        type: "error",
        title: "Duplicate Code",
        message: `The coupon code "${code}" already exists.`
      });
      return;
    }

    const newCoupon = {
      code: code.toUpperCase().trim(),
      type,
      value: Number(value),
      minOrder: Number(minOrder) || 0,
      expiry: expiry || "N/A",
      active: true
    };

    setCoupons((prev) => [newCoupon, ...prev]);
    notify({
      type: "success",
      title: "Coupon Created",
      message: `Coupon "${newCoupon.code}" is now active.`
    });

    // Reset Form
    setCode("");
    setValue("");
    setMinOrder("");
    setExpiry("");
  }

  function toggleCouponStatus(idx) {
    setCoupons((current) =>
      current.map((c, i) => (i === idx ? { ...c, active: !c.active } : c))
    );
    notify({
      type: "success",
      title: "Status Updated",
      message: "Coupon status was modified successfully."
    });
  }

  function handleDeleteCoupon(idx, name) {
    if (!window.confirm(`Are you sure you want to delete coupon "${name}"?`)) return;
    setCoupons((current) => current.filter((_, i) => i !== idx));
    notify({
      type: "success",
      title: "Coupon Deleted",
      message: `Removed "${name}" from promotion codes.`
    });
  }

  return (
    <AdminPage eyebrow="Growth" title="Promotions">
      <div className="admin-split-layout" style={{ display: "grid", gridTemplateColumns: "0.8fr 1.2fr", gap: "24px", alignItems: "start" }}>
        
        {/* Left Pane - Coupon Builder Form */}
        <div className="admin-panel" style={{ padding: "20px", background: "white", border: "1px solid var(--line)", borderRadius: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", borderBottom: "1px solid var(--line)", paddingBottom: "12px", marginBottom: "16px" }}>
            <Tag size={20} style={{ color: "var(--orange)" }} />
            <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Coupon Builder</h3>
          </div>

          <form onSubmit={handleCreateCoupon} style={{ display: "grid", gap: "14px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "var(--muted)" }}>Coupon Code</label>
              <input
                type="text"
                placeholder="e.g. RACE20"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--line)" }}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "var(--muted)" }}>Discount Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--line)", background: "var(--surface)", color: "var(--ink)" }}
              >
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat Amount (KES)</option>
              </select>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "var(--muted)" }}>Discount Value</label>
              <input
                type="number"
                min={1}
                placeholder={type === "percent" ? "e.g. 15 (%)" : "e.g. 300 (KES)"}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                required
                style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--line)" }}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "var(--muted)" }}>Minimum Order (KES)</label>
              <input
                type="number"
                min={0}
                placeholder="e.g. 1000 (Optional)"
                value={minOrder}
                onChange={(e) => setMinOrder(e.target.value)}
                style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--line)" }}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "var(--muted)" }}>Expiry Date</label>
              <input
                type="date"
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--line)", background: "var(--surface)", color: "var(--ink)" }}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "10px" }}>
              Activate Code
            </button>
          </form>
        </div>

        {/* Right Pane - Active Coupons List */}
        <div className="admin-panel" style={{ padding: "20px", background: "white", border: "1px solid var(--line)", borderRadius: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", borderBottom: "1px solid var(--line)", paddingBottom: "12px", marginBottom: "16px" }}>
            <BadgePercent size={20} style={{ color: "#10b981" }} />
            <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Campaign Coupons</h3>
          </div>

          <div className="table-wrap">
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--line)" }}>
                  <th style={{ textAlign: "left", padding: "8px" }}>Code</th>
                  <th style={{ textAlign: "center", padding: "8px" }}>Discount</th>
                  <th style={{ textAlign: "center", padding: "8px" }}>Min Spend</th>
                  <th style={{ textAlign: "center", padding: "8px" }}>Expiry</th>
                  <th style={{ textAlign: "center", padding: "8px" }}>Status</th>
                  <th style={{ textAlign: "right", padding: "8px" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((coupon, idx) => (
                  <tr key={idx} style={{ borderBottom: "1px solid var(--line)" }}>
                    <td style={{ padding: "10px 8px" }}>
                      <strong style={{ color: "var(--orange-dark)", letterSpacing: "0.5px" }}>{coupon.code}</strong>
                    </td>
                    <td style={{ textAlign: "center", padding: "10px 8px" }}>
                      {coupon.type === "percent" ? `${coupon.value}% Off` : formatCurrency(coupon.value)}
                    </td>
                    <td style={{ textAlign: "center", padding: "10px 8px" }}>
                      {coupon.minOrder > 0 ? formatCurrency(coupon.minOrder) : "None"}
                    </td>
                    <td style={{ textAlign: "center", padding: "10px 8px", fontSize: "0.8rem", color: "var(--muted)" }}>
                      {coupon.expiry}
                    </td>
                    <td style={{ textAlign: "center", padding: "10px 8px" }}>
                      <button
                        onClick={() => toggleCouponStatus(idx)}
                        style={{ background: "transparent", border: "none", cursor: "pointer", display: "inline-flex", color: coupon.active ? "#10b981" : "var(--muted)" }}
                      >
                        {coupon.active ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                      </button>
                    </td>
                    <td style={{ textAlign: "right", padding: "10px 8px" }}>
                      <button
                        className="btn btn-sm btn-danger"
                        style={{ padding: "6px", display: "inline-flex", alignItems: "center" }}
                        onClick={() => handleDeleteCoupon(idx, coupon.code)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
                {coupons.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: "center", padding: "20px", color: "var(--muted)" }}>
                      No promotions active. Use the coupon builder to activate codes.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </AdminPage>
  );
}
