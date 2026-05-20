import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import { AdminEmptyRow, AdminFeedback, AdminPage } from "../../../components/admin/AdminPage";
import { getUsers, createCustomer } from "../../../services/userService";
import useToast from "../../../hooks/useToast";

export default function Customers() {
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState("loading");
  const [showModal, setShowModal] = useState(false);
  const { notify } = useToast();

  // Form fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = () => {
    setStatus("loading");
    getUsers()
      .then((items) => {
        setUsers(items);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !email || !password) {
      notify({
        type: "error",
        title: "Validation Error",
        message: "Please fill in all required fields."
      });
      return;
    }
    setSubmitting(true);
    try {
      await createCustomer({ fullName, email, phone: phone || null, password, role });
      notify({
        type: "success",
        title: "Success",
        message: `Registered user ${fullName} successfully.`
      });
      setShowModal(false);
      setFullName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setRole("customer");
      fetchUsers();
    } catch (error) {
      notify({
        type: "error",
        title: "Registration Failed",
        message: error.message || "Could not add customer."
      });
    } finally {
      setSubmitting(false);
    }
  };

  const actions = (
    <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
      <Plus size={16} />
      <span>Add Customer</span>
    </button>
  );

  return (
    <AdminPage eyebrow="CRM" title="Customers" actions={actions}>
      {status === "loading" && <AdminFeedback>Loading customers...</AdminFeedback>}
      {status === "error" && <AdminFeedback type="error">Could not load customers from the backend.</AdminFeedback>}
      
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th></tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.fullName}</td>
                <td>{user.email}</td>
                <td>{user.phone || "Not added"}</td>
                <td><span className={`status-pill ${user.role}`}>{user.role}</span></td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {status === "ready" && users.length === 0 && <AdminEmptyRow colSpan={5} message="No users found." />}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Customer</h2>
              <button className="modal-close-btn" aria-label="Close" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="admin-form" style={{ display: "flex", flexDirection: "column", gap: "16px", padding: 0, border: "none", background: "none" }}>
              <div className="form-group">
                <label style={{ display: "block", marginBottom: "6px", fontSize: "0.85rem", color: "#64748b" }}>Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#f8fafc", color: "#0f172a" }}
                />
              </div>

              <div className="form-group">
                <label style={{ display: "block", marginBottom: "6px", fontSize: "0.85rem", color: "#64748b" }}>Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="john@example.com"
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
                <label style={{ display: "block", marginBottom: "6px", fontSize: "0.85rem", color: "#64748b" }}>Password *</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#f8fafc", color: "#0f172a" }}
                />
              </div>

              <div className="form-group">
                <label style={{ display: "block", marginBottom: "6px", fontSize: "0.85rem", color: "#64748b" }}>Role *</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#f8fafc", color: "#0f172a" }}
                >
                  <option value="customer">Customer</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end", marginTop: "12px" }}>
                <button type="button" className="btn btn-light btn-sm" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                  {submitting ? "Adding..." : "Add Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminPage>
  );
}
