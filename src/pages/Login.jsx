import { useState, useMemo } from "react";
import { login } from "../api/api";
import { useAuth } from "../auth/AuthContext_Tp";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";
import useSessionUser from "../hooks/useSessionUser";
const validateEmail = (v) =>
  !v ? "Email is required" :
  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "Enter a valid email" : "";

const validatePassword = (v) =>
  !v ? "Password is required" :
  v.length < 6 ? "Password must be at least 6 characters" : "";

export default function Login() {
  const [form, setForm] = useState({});
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState("");
  const { setAuth } = useAuth();
  const navigate = useNavigate();

  const errors = useMemo(() => ({
    email: validateEmail(form.email),
    password: validatePassword(form.password),
  }), [form]);

  const hasErrors = Object.values(errors).some(Boolean);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((t) => ({ ...t, [name]: true }));
  };

  const submit = async () => {
    // e.preventDefault();
    // setTouched({ email: true, password: true });
    // setServerError("");

    // if (hasErrors) return;

    try {
      const data = await login(form); // { token, user }
      setAuth(data);
      navigate("/timedpayment");
    } catch (err) {
      setServerError(err?.response?.data?.message || "Invalid credentials");
    }
  };

    const { user, loading, isAuthed } = useSessionUser(); // returns { userId } when logged in
    const userId = user?.userId ?? null;

    const email = user?.email ?? null;

    setForm({email});

    submit();

  // return (
  //   <div className="auth-bg clean-bg">
  //     <div className="auth-card">
  //       <h1 className="auth-title">Sign in</h1>
  //       <form onSubmit={submit} className="auth-form" noValidate>
  //         <div className={`field ${touched.email && errors.email ? "has-error" : ""}`}>
  //           <label htmlFor="email">Email</label>
  //           <input
  //             id="email"
  //             name="email"
  //             type="email"
  //             value={form.email}
  //             onChange={handleChange}
  //             onBlur={handleBlur}
  //             autoComplete="email"
  //             placeholder="you@example.com"
  //           />
  //           {touched.email && errors.email && <span className="error">{errors.email}</span>}
  //         </div>

  //         <div className={`field ${touched.password && errors.password ? "has-error" : ""}`}>
  //           <label htmlFor="password">Password</label>
  //           <input
  //             id="password"
  //             name="password"
  //             type="password"
  //             value={form.password}
  //             onChange={handleChange}
  //             onBlur={handleBlur}
  //             autoComplete="current-password"
  //             placeholder="••••••••"
  //           />
  //           {touched.password && errors.password && <span className="error">{errors.password}</span>}
  //         </div>

  //         {serverError && <div className="auth-error">{serverError}</div>}

  //         <button className="auth-btn" type="submit" disabled={hasErrors}>Login</button>

  //         <p className="auth-alt">
  //           No account? <Link to="/register">Register</Link>
  //         </p>
  //       </form>
  //     </div>
  //   </div>
  // );

  return(
    <>
    <p>Loading</p>
    </>
  );
}
