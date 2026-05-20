import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../../hooks/useAuth";
import useToast from "../../../hooks/useToast";

export default function Register() {
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "" });
  const { register, error } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    try {
      await register(form);
      notify({
        type: "success",
        title: "Account created",
        message: "Your Racemart profile is ready."
      });
      navigate("/");
    } catch (authError) {
      notify({
        type: "error",
        title: "Registration failed",
        message: authError.message
      });
    }
  }

  return (
    <section className="auth-card">
      <span>Create account</span>
      <h1>Join Racemart</h1>
      <p>Your profile stores a clear user model: name, email, phone, role, and account creation date.</p>
      <form onSubmit={submit}>
        <label>Full name<input name="fullName" value={form.fullName} onChange={updateField} required /></label>
        <label>Email address<input name="email" type="email" value={form.email} onChange={updateField} required /></label>
        <label>Phone number<input name="phone" value={form.phone} onChange={updateField} /></label>
        <label>Password<input name="password" type="password" value={form.password} onChange={updateField} required /></label>
        {error && <strong className="form-error">{error}</strong>}
        <button className="btn btn-primary btn-wide" type="submit">Create account</button>
      </form>
      <small>Already registered? <Link to="/login">Login</Link></small>
    </section>
  );
}
