import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { apiFetch } from "../api/fetcher";
import { getDeviceId } from "../util/deviceId";

export default function LoginSignup() {
  const navigate = useNavigate();

  // Centralized URLs & endpoints
  const URLS = {
    home: "/",
    signupDone: "/", // change to '/otp' or '/welcome' if needed
    forgot: "/forgot",
    otp: "/otp",
  };

  const ENDPOINTS = {
    login: "/auth/login",
    register: "/auth/register", // <— assumed; change if your backend differs
  };

  const [role, setRole] = useState("user");
  const [tab, setTab] = useState("signin"); // "signin" | "signup"
  const [signin, setSignin] = useState({ email: "", password: "" });
  const [signup, setSignup] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    if (busy) return;

    try {
      setBusy(true);

      if (tab === "signin") {
        // ⬇️ FETCH: Sign in
        const res = await apiFetch(ENDPOINTS.login, {
          method: "POST",
          body: JSON.stringify({
            email: signin.email,
            password: signin.password, // optional per your request; backend may still require it
            deviceId: getDeviceId(),
            role, // include if your API cares; otherwise remove
          }),
        });

        if (res.status === 202) {
          // OTP step-up required
          const { challengeId } = await res.json().catch(() => ({}));
          navigate(URLS.otp, { replace: true, state: { challengeId, email: signin.email } });
          return;
        }

        if (!res.ok) {
          const txt = await res.text().catch(() => "Login failed");
          setMessage(txt || "Login failed");
          return;
        }

        // success
        navigate(URLS.home, { replace: true });
      } else {
        // ⬇️ FETCH: Sign up (assumes /auth/register)
        const res = await apiFetch(ENDPOINTS.register, {
          method: "POST",
          body: JSON.stringify({
            name: signup.name,
            email: signup.email,
            password: signup.password, // optional in UI; backend may require
            role,
          }),
        });

        if (!res.ok) {
          const txt = await res.text().catch(() => "Sign up failed");
          setMessage(txt || "Sign up failed");
          return;
        }

        // If your backend returns 202 here for OTP, you can handle similarly:
        // if (res.status === 202) {
        //   const { challengeId } = await res.json();
        //   navigate(URLS.otp, { replace: true, state: { challengeId, email: signup.email } });
        //   return;
        // }

        navigate(URLS.signupDone, { replace: true });
      }
    } catch (err) {
      setMessage(tab === "signin" ? "Login failed" : "Sign up failed");
    } finally {
      setBusy(false);
    }
  }

  const bgGradient = "bg-gradient-to-br from-[#2b003f] via-[#3b0066] to-[#57008d]";

  return (
    <div className={`min-h-screen ${bgGradient} flex items-center justify-center p-4`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-md"
      >
        {/* Brand header */}
        <div className="mb-6 text-center">
          <div className="inline-flex items-center gap-2">
            <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center shadow-md">
              <div className="h-10 w-2 rotate-45 bg-white/90 rounded" />
            </div>
            <span className="text-white text-2xl font-semibold tracking-wide">BudgetBounty</span>
          </div>
          <p className="text-white/70 text-sm mt-2">Secure access portal</p>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl p-5 border border-white/15">
          {/* Role selector */}
          <div className="grid grid-cols-2 gap-2 mb-4" role="tablist" aria-label="Select role">
            {(["user", "admin"]).map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={
                  "rounded-xl py-2 text-sm font-medium transition shadow-sm focus:outline-none focus:ring-2 focus:ring-white " +
                  (role === r
                    ? "bg-white text-[#3b0066]"
                    : "bg-white/10 text-white hover:bg-white/20")
                }
                aria-pressed={role === r}
              >
                {r === "user" ? "User" : "Admin"}
              </button>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-white/10 p-1 rounded-xl mb-4" role="tablist" aria-label="Choose action">
            {[
              { id: "signin", label: "Sign in" },
              { id: "signup", label: "Sign up" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={
                  "flex-1 rounded-lg py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-white " +
                  (tab === t.id ? "bg-white text-[#3b0066]" : "text-white hover:bg-white/20")
                }
                aria-selected={tab === t.id}
              >
                {t.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {tab === "signup" && (
              <div>
                <label className="block text-xs text-white/80 mb-1" htmlFor="name">
                  Full name
                </label>
                <input
                  id="name"
                  type="text"
                  value={signup.name}
                  onChange={(e) => setSignup({ ...signup, name: e.target.value })}
                  placeholder="Jane Doe"
                  className="w-full rounded-xl border border-white/20 bg-white/90 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#ffbb00]"
                  autoComplete="name"
                />
              </div>
            )}

            <div>
              <label className="block text-xs text-white/80 mb-1" htmlFor="email">
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={tab === "signin" ? signin.email : signup.email}
                onChange={(e) =>
                  tab === "signin"
                    ? setSignin({ ...signin, email: e.target.value })
                    : setSignup({ ...signup, email: e.target.value })
                }
                placeholder="name@example.com"
                className="w-full rounded-xl border border-white/20 bg-white/90 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#ffbb00]"
                autoComplete="email"
              />
            </div>

            <div>
              <label className="block text-xs text-white/80 mb-1" htmlFor="password">
                {tab === "signup" ? "Create password (optional)" : "Password (optional)"}
              </label>
              <input
                id="password"
                type="password"
                value={tab === "signin" ? signin.password : signup.password}
                onChange={(e) =>
                  tab === "signin"
                    ? setSignin({ ...signin, password: e.target.value })
                    : setSignup({ ...signup, password: e.target.value })
                }
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/20 bg-white/90 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#ffbb00]"
                autoComplete={tab === "signup" ? "new-password" : "current-password"}
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className={
                "w-full rounded-xl font-semibold py-2 shadow focus:outline-none focus:ring-2 focus:ring-white " +
                (busy ? "bg-white/30 text-white/60 cursor-not-allowed" : "bg-[#ffbb00] text-[#2b003f] hover:brightness-95")
              }
            >
              {busy ? (tab === "signin" ? "Signing in…" : "Creating…") : tab === "signin" ? "Sign in" : "Create account"}
            </button>

            <div className="text-center">
              <Link
                to={URLS.forgot}
                className="inline-block mt-2 text-xs text-white underline hover:text-white/90"
              >
                Forgot password?
              </Link>
            </div>

            {message && (
              <div className="rounded-lg bg-white/15 border border-white/20 p-2 text-center text-xs text-white">
                {message}
              </div>
            )}
          </form>

          <div className="mt-4 text-[11px] text-white/70 text-center">
            By continuing, you agree to the{" "}
            <a href="#" className="underline hover:text-white">Terms</a> and{" "}
            <a href="#" className="underline hover:text-white">Privacy</a>.
          </div>
        </div>

        <footer className="text-center text-white/60 text-xs mt-6">
          © {new Date().getFullYear()} BudgetBounty
        </footer>
      </motion.div>
    </div>
  );
}
