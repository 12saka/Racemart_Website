import { Store, CreditCard, ShieldAlert, Save } from "lucide-react";
import { useState, useEffect } from "react";
import { AdminPage } from "../../../components/admin/AdminPage";
import useToast from "../../../hooks/useToast";

export default function Settings() {
  const { notify } = useToast();
  
  // Settings state loaded from localStorage or defaults
  const [form, setForm] = useState({
    storeName: "Racemart Auto Parts",
    supportEmail: "info@racemart.co.ke",
    supportPhone: "+254 712 345 678",
    deliveryFee: "350",
    serviceFee: "50",
    freeShippingMin: "10000",
    mpesaTill: "9876543",
    maintenanceMode: false
  });

  useEffect(() => {
    const saved = localStorage.getItem("racemart_settings");
    if (saved) {
      try {
        setForm(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load settings from storage", e);
      }
    }
  }, []);

  function handleInputChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  function handleSave(e) {
    e.preventDefault();
    localStorage.setItem("racemart_settings", JSON.stringify(form));
    notify({
      type: "success",
      title: "Settings Saved",
      message: "Store configuration has been updated successfully."
    });
  }

  return (
    <AdminPage eyebrow="System" title="Settings" actions={
      <button className="btn btn-primary" onClick={handleSave} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <Save size={16} /> Save Changes
      </button>
    }>
      <form onSubmit={handleSave} style={{ display: "grid", gap: "24px" }}>
        <div className="admin-split-layout" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
          
          {/* Store Profile Section */}
          <div className="admin-panel" style={{ padding: "20px", background: "white", border: "1px solid var(--line)", borderRadius: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", borderBottom: "1px solid var(--line)", paddingBottom: "12px", marginBottom: "16px" }}>
              <Store size={20} style={{ color: "var(--orange)" }} />
              <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Store Profile</h3>
            </div>
            
            <div style={{ display: "grid", gap: "12px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "var(--muted)" }}>Store Name</label>
                <input
                  type="text"
                  name="storeName"
                  value={form.storeName}
                  onChange={handleInputChange}
                  required
                  style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--line)" }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "var(--muted)" }}>Support Email</label>
                <input
                  type="email"
                  name="supportEmail"
                  value={form.supportEmail}
                  onChange={handleInputChange}
                  required
                  style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--line)" }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "var(--muted)" }}>Support Phone Line</label>
                <input
                  type="text"
                  name="supportPhone"
                  value={form.supportPhone}
                  onChange={handleInputChange}
                  required
                  style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--line)" }}
                />
              </div>
            </div>
          </div>

          {/* Payment & Logistics Configuration */}
          <div className="admin-panel" style={{ padding: "20px", background: "white", border: "1px solid var(--line)", borderRadius: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", borderBottom: "1px solid var(--line)", paddingBottom: "12px", marginBottom: "16px" }}>
              <CreditCard size={20} style={{ color: "#10b981" }} />
              <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Payments & Logistics</h3>
            </div>

            <div style={{ display: "grid", gap: "12px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "var(--muted)" }}>Standard Delivery Fee (KES)</label>
                <input
                  type="number"
                  name="deliveryFee"
                  value={form.deliveryFee}
                  onChange={handleInputChange}
                  required
                  style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--line)" }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "var(--muted)" }}>Service Handling Fee (KES)</label>
                <input
                  type="number"
                  name="serviceFee"
                  value={form.serviceFee}
                  onChange={handleInputChange}
                  required
                  style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--line)" }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "var(--muted)" }}>Minimum Order for Free Delivery (KES)</label>
                <input
                  type="number"
                  name="freeShippingMin"
                  value={form.freeShippingMin}
                  onChange={handleInputChange}
                  required
                  style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--line)" }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <label style={{ fontSize: "0.8rem", fontWeight: "700", color: "var(--muted)" }}>M-Pesa Buy Goods Till No.</label>
                <input
                  type="text"
                  name="mpesaTill"
                  value={form.mpesaTill}
                  onChange={handleInputChange}
                  required
                  style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--line)" }}
                />
              </div>
            </div>
          </div>

        </div>

        {/* Maintenance / Safety Mode */}
        <div className="admin-panel" style={{ padding: "20px", background: "white", border: "1px solid var(--line)", borderRadius: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", borderBottom: "1px solid var(--line)", paddingBottom: "12px", marginBottom: "16px" }}>
            <ShieldAlert size={20} style={{ color: "var(--red)" }} />
            <h3 style={{ margin: 0, fontSize: "1.1rem" }}>System Maintenance & Security</h3>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <input
              type="checkbox"
              id="maintenanceMode"
              name="maintenanceMode"
              checked={form.maintenanceMode}
              onChange={handleInputChange}
              style={{ width: "20px", height: "20px", cursor: "pointer" }}
            />
            <label htmlFor="maintenanceMode" style={{ fontSize: "0.95rem", fontWeight: "600", cursor: "pointer" }}>
              Enable Maintenance Mode (Disable frontend cart checkout functionality)
            </label>
          </div>
          <p style={{ margin: "8px 0 0 32px", fontSize: "0.8rem", color: "var(--muted)" }}>
            When enabled, users will see a maintenance alert at the checkout stage, preventing any new orders from being placed.
          </p>
        </div>
      </form>
    </AdminPage>
  );
}
