import { Link, Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <main className="auth-layout">
      <Link className="brand auth-brand" to="/">
        <span className="brand-mark">R</span>
        <span>Racemart</span>
      </Link>
      <Outlet />
    </main>
  );
}
