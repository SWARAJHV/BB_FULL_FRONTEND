import { useMemo, useState } from "react";
import { register } from "../api/api";
import { useAuth } from "../auth/AuthContext_Tp";
import { Link, useNavigate } from "react-router-dom";
import "./Register.css";

const validateName = (v) =>
  !v.trim() ? "Name is required" :
  v.trim().length < 2 ? "Name must be at least 2 characters" : "";

const validateEmail = (v) =>
  !v ? "Email is required" :
  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "Enter a valid email" : "";

const validatePassword = (v) =>
  !v ? "Password is required" :
  v.length < 6 ? "Must be 6+ characters" :
  !/(?=.*[A-Za-z])(?=.*\d)/.test(v) ? "Use letters and numbers" : "";

const validateConfirm = (p, c) =>
  !c ? "Please re-enter password" :
  p !== c ? "Passwords do not match" : "";

const validatePAN = (v) =>
  !v ? "" :
  !/^[A-Z]{5}\d{4}[A-Z]$/.test(v) ? "PAN format: AAAAA9999A" : "";

export default function Register() {
  const [form, setForm] = useState({
    name: "", email: "", password: "", confirmPassword: "", pan: ""
  });
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState("");
  const { setAuth } = useAuth();
  const navigate = useNavigate();

  const errors = useMemo(() => ({
    name: validateName(form.name),
    email: validateEmail(form.email),
    password: validatePassword(form.password),
    confirmPassword: validateConfirm(form.password, form.confirmPassword),
    pan: validatePAN(form.pan),
  }), [form]);

  const hasErrors = Object.values(errors).some(Boolean);

  const handleChange = (e) => {
    const { name, value } = e.target;
    // PAN uppercase as user types
    const next = name === "pan" ? value.toUpperCase() : value;
    setForm((f) => ({ ...f, [name]: next }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((t) => ({ ...t, [name]: true }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setTouched({
      name: true, email: true, password: true, confirmPassword: true, pan: true
    });
    setServerError("");

    if (hasErrors) return;

    try {
      const { confirmPassword, ...payload } = form;
      const data = await register(payload); // { token, user }
      setAuth(data);
      navigate("/");
    } catch (err) {
      setServerError(err?.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="auth-bg clean-bg">
      <div className="auth-card">
        <h1 className="auth-title">Create account</h1>
        <form onSubmit={submit} className="auth-form" noValidate>
          <div className={`field ${touched.name && errors.name ? "has-error" : ""}`}>
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Your name"
              autoComplete="name"
            />
            {touched.name && errors.name && <span className="error">{errors.name}</span>}
          </div>

          <div className={`field ${touched.email && errors.email ? "has-error" : ""}`}>
            <label htmlFor="reg-email">Email</label>
            <input
              id="reg-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              autoComplete="email"
              placeholder="you@example.com"
            />
            {touched.email && errors.email && <span className="error">{errors.email}</span>}
          </div>

          <div className={`field ${touched.password && errors.password ? "has-error" : ""}`}>
            <label htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              onBlur={handleBlur}
              autoComplete="new-password"
              placeholder="At least 6 characters"
            />
            {touched.password && errors.password && <span className="error">{errors.password}</span>}
          </div>

          <div className={`field ${touched.confirmPassword && errors.confirmPassword ? "has-error" : ""}`}>
            <label htmlFor="confirm-password">Re-enter Password</label>
            <input
              id="confirm-password"
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              autoComplete="new-password"
              placeholder="Re-enter password"
            />
            {touched.confirmPassword && errors.confirmPassword && (
              <span className="error">{errors.confirmPassword}</span>
            )}
          </div>

          <div className={`field ${touched.pan && errors.pan ? "has-error" : ""}`}>
            <label htmlFor="pan">PAN <span className="muted">(optional)</span></label>
            <input
              id="pan"
              name="pan"
              value={form.pan}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="ABCDE1234F"
            />
            {touched.pan && errors.pan && <span className="error">{errors.pan}</span>}
          </div>

          {serverError && <div className="auth-error">{serverError}</div>}

          <button className="auth-btn" type="submit" disabled={hasErrors}>Register</button>

          <p className="auth-alt">
            Have an account? <Link to="/login">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
