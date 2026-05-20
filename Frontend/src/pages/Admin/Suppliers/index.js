import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import { AdminEmptyRow, AdminFeedback, AdminPage } from "../../../components/admin/AdminPage";
import { getSuppliers, createSupplier } from "../../../services/supplierService";
import useToast from "../../../hooks/useToast";

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [status, setStatus] = useState("loading");
  const [showModal, setShowModal] = useState(false);
  const { notify } = useToast();

  // Form fields
  const [name, setName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchSuppliers = () => {
    setStatus("loading");
    getSuppliers()
      .then((items) => {
        setSuppliers(items);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !contactName || !email) {
      notify({
        type: "error",
        title: "Validation Error",
        message: "Please fill in all required fields."
      });
      return;
    }
    setSubmitting(true);
    try {
      await createSupplier({ name, contactName, email, phone: phone || null, address: address || null });
      notify({
        type: "success",
        title: "Success",
        message: `Supplier ${name} added successfully.`
      });
      setShowModal(false);
      setName("");
      setContactName("");
      setEmail("");
      setPhone("");
      setAddress("");
      fetchSuppliers();
    } catch (error) {
      notify({
        type: "error",
        title: "Submission Failed",
        message: error.message || "Could not add supplier."
      });
    } finally {
      setSubmitting(false);
    }
  };

  const actions = (
    <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
      <Plus size={16} />
      <span>Add Supplier</span>
    </button>
  );

  return (
    <AdminPage eyebrow="Logistics" title="Suppliers" actions={actions}>
      {status === "loading" && <AdminFeedback>Loading suppliers...</AdminFeedback>}
      {status === "error" && <AdminFeedback type="error">Could not load suppliers from backend database.</AdminFeedback>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Company Name</th>
              <th>Contact Person</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Address</th>
              <th>Registered</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map((supplier) => (
              <tr key={supplier.id}>
                <td><strong>{supplier.name}</strong></td>
                <td>{supplier.contactName}</td>
                <td>{supplier.email}</td>
                <td>{supplier.phone || "N/A"}</td>
                <td>{supplier.address || "N/A"}</td>
                <td>{new Date(supplier.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {status === "ready" && suppliers.length === 0 && (
              <AdminEmptyRow colSpan={6} message="No suppliers registered yet." />
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Product Supplier</h2>
              <button className="modal-close-btn" aria-label="Close" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="admin-form" style={{ display: "flex", flexDirection: "column", gap: "16px", padding: 0, border: "none", background: "none" }}>
              <div className="form-group">
                <label style={{ display: "block", marginBottom: "6px", fontSize: "0.85rem", color: "#64748b" }}>Company Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Corporation"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#f8fafc", color: "#0f172a" }}
                />
              </div>

              <div className="form-group">
                <label style={{ display: "block", marginBottom: "6px", fontSize: "0.85rem", color: "#64748b" }}>Contact Person *</label>
                <input
                  type="text"
                  required
                  placeholder="Jane Smith"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#f8fafc", color: "#0f172a" }}
                />
              </div>

              <div className="form-group">
                <label style={{ display: "block", marginBottom: "6px", fontSize: "0.85rem", color: "#64748b" }}>Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="logistics@acme.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#f8fafc", color: "#0f172a" }}
                />
              </div>

              <div className="form-group">
                <label style={{ display: "block", marginBottom: "6px", fontSize: "0.85rem", color: "#64748b" }}>Phone Number</label>
                <input
                  type="tel"
                  placeholder="e.g. +254700000000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#f8fafc", color: "#0f172a" }}
                />
              </div>

              <div className="form-group">
                <label style={{ display: "block", marginBottom: "6px", fontSize: "0.85rem", color: "#64748b" }}>Physical Address</label>
                <textarea
                  placeholder="Warehouse 4, Mombasa Road, Nairobi"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={2}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#f8fafc", color: "#0f172a", resize: "none" }}
                />
              </div>

              <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end", marginTop: "12px" }}>
                <button type="button" className="btn btn-light btn-sm" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                  {submitting ? "Adding..." : "Add Supplier"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminPage>
  );
}
