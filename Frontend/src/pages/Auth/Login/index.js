import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../../../hooks/useAuth";
import useToast from "../../../hooks/useToast";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const { login, error } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    try {
      await login(form);
      notify({
        type: "success",
        title: "Welcome back",
        message: "You are now signed in to Racemart."
      });
      navigate(location.state?.from?.pathname || "/");
    } catch (authError) {
      notify({
        type: "error",
        title: "Login failed",
        message: authError.message
      });
    }
  }

  return (
    <section className="auth-card">
      <span>Welcome back</span>
      <h1>Login to Racemart</h1>
      <p>Use your customer account, or admin@racemart.co.ke / Admin1234 for the admin model.</p>
      <form onSubmit={submit}>
        <label>Email address<input name="email" type="email" value={form.email} onChange={updateField} required /></label>
        <label>Password<input name="password" type="password" value={form.password} onChange={updateField} required /></label>
        {error && <strong className="form-error">{error}</strong>}
        <button className="btn btn-primary btn-wide" type="submit">Login</button>
      </form>
      <small>New to Racemart? <Link to="/register">Create an account</Link></small>
    </section>
  );
}
