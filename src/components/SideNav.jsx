import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { apiFetch } from "../api/fetcher";
import { useAuth } from "../auth/AuthContext";
import "../css/SideNav.css"; // keep your existing CSS (sn2-* classes)

export default function SideNavigation() {
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [profile, setProfile] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth(); // { userId, email?, name? } from /auth/me

  const toggle = useCallback(() => setOpen(v => !v), []);
  const close  = useCallback(() => setOpen(false), []);

  const go = useCallback((path) => {
    if (path && path !== location.pathname) navigate(path);
    setTimeout(close, 150);
  }, [navigate, location.pathname, close]);

  // ESC to close
  useEffect(() => {
    const onEsc = (e) => e.key === "Escape" && close();
    if (open) document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [open, close]);

  // Fetch profile by session (preferred) or by userId
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        // Try a session-scoped profile first (recommended)
        let res = await apiFetch("/auth/me/profile");
        if (!res.ok) {
          // fallback to id-based endpoint if your API is like /users/:id
          if (user?.userId) {
            res = await apiFetch(`/users/${encodeURIComponent(user.userId)}`);
          }
        }
        if (res?.ok) {
          const data = await res.json();
          if (alive) setProfile(data);
        }
      } catch {
        // ignore; we'll just show user values from context
      }
    })();
    return () => { alive = false; };
  }, [user?.userId]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try { await apiFetch("/auth/logout", { method: "POST" }); } catch {}
    window.location.href = "/login";
  };

  const items = [
    { label: "Home",           path: "/home",              match: p => p === "/home" || p === "/" },
    { label: "Beneficiaries",  path: "/beneficiaries",     match: p => p.startsWith("/beneficiaries") },
    { label: "Transactions",   path: "/payment/history",   match: p => p.startsWith("/payment/history") },
    { label: "Contact",        path: "/contact",           match: p => p.startsWith("/contact") },
  ];

  // Prefer server-fetched profile, then AuthContext, else fallback text
  const displayName  = profile?.name  ?? user?.name  ?? "User";
  const displayEmail = profile?.email ?? user?.email ?? "";
  const avatarLetter = (displayName || displayEmail || "U").slice(0,1).toUpperCase();

  return (
    <>
      {/* Hamburger (white circle with purple outline) */}
      {!open && (
        <button className="sn2-hamburger" aria-label="menu" onClick={toggle}>
          <span /><span /><span />
          <div className="sn2-ripple" />
        </button>
      )}

      {/* Overlay */}
      {open && (
        <div className="sn2-overlay" onClick={close}>
          <div className="sn2-overlay-pattern" />
        </div>
      )}

      {/* Drawer */}
      <aside className={`sn2-drawer ${open ? "open" : ""}`} role="navigation" aria-hidden={!open}>
        <header className="sn2-header">
          <button className="sn2-close" onClick={close} aria-label="close">×</button>
          <div className="sn2-brand">
            <div className="sn2-logo" />
            <div className="sn2-brand-text">
              <div className="sn2-brand-title">BudgetBounty</div>
              <div className="sn2-brand-sub">Digital Transfers</div>
            </div>
          </div>
        </header>

        <nav className="sn2-items">
          {items.map((it, i) => {
            const active = it.match ? it.match(location.pathname) : (location.pathname === it.path);
            return (
              <button
                key={it.path}
                className={`sn2-item ${active ? "active" : ""}`}
                onClick={() => go(it.path)}
                style={{ "--delay": `${i * 0.08}s` }}
              >
                <span className="sn2-item-text">{it.label}</span>
                <span className="sn2-item-arrow">›</span>
                <span className="sn2-item-glow" />
              </button>
            );
          })}
        </nav>

        <footer className="sn2-footer">
          <div className="sn2-user">
            <div className="sn2-avatar">{avatarLetter}</div>
            <div className="sn2-user-meta">
              <div className="sn2-user-name">{displayName}</div>
              <div className="sn2-user-email">{displayEmail}</div>
            </div>
          </div>

          <button
            className="sn2-logout"
            onClick={handleLogout}
            disabled={loggingOut}
            aria-busy={loggingOut ? "true" : "false"}
          >
            {loggingOut ? "Logging out…" : "Logout"}
          </button>
        </footer>
      </aside>
    </>
  );
}
