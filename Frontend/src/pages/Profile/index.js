import { Mail, Phone, ShieldCheck, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <section className="profile-page">
      <aside className="profile-card">
        <div className="profile-avatar large">
          <UserRound size={40} />
        </div>
        <span>Welcome</span>
        <h1>{user.fullName}</h1>
        <p>{user.role} account</p>
        <button className="btn btn-primary btn-wide" onClick={handleLogout}>Logout</button>
      </aside>

      <div className="profile-details">
        <h2>Profile details</h2>
        <div className="profile-detail-row">
          <Mail size={20} />
          <div>
            <span>Email address</span>
            <strong>{user.email}</strong>
          </div>
        </div>
        <div className="profile-detail-row">
          <Phone size={20} />
          <div>
            <span>Phone number</span>
            <strong>{user.phone || "Not added yet"}</strong>
          </div>
        </div>
        <div className="profile-detail-row">
          <ShieldCheck size={20} />
          <div>
            <span>Account status</span>
            <strong>{user.isActive ? "Active and verified" : "Inactive"}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
