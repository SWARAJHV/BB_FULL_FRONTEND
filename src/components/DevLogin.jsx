// src/components/DevLogin.jsx
import React, { useEffect, useState } from "react";
import { apiFetch } from "../api/fetcher";

// Only render if enabled via env (Vite): VITE_ENABLE_DEV_LOGIN=true
const ENABLED = import.meta.env.VITE_ENABLE_DEV_LOGIN === "true";

export default function DevLogin({ onLoggedIn }) {
  const [userId, setUserId] = useState("U001"); // local field you can change
  const [msg, setMsg] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await apiFetch("/auth/session");
        if (!alive) return;
        if (res.ok) {
          const j = await res.json().catch(() => ({}));
          if (j?.loggedIn) onLoggedIn?.(j);
        }
      } catch { /* ignore */ }
    })();
    return () => { alive = false; };
  }, [onLoggedIn]);

  async function login() {
    setMsg("");
    try {
      const res = await apiFetch("/auth/dev-login", {
        method: "POST",
        body: JSON.stringify({ userId }), // dev-only: BE sets session to this userId
      });
      if (!res.ok) {
        const t = await res.text().catch(() => "");
        setMsg(t || "Login failed");
        return;
      }
      const j = await res.json().catch(() => ({}));
      onLoggedIn?.(j);
    } catch {
      setMsg("Network error");
    }
  }

  if (!ENABLED) {
    // In prod, render nothing (or null) to avoid footguns
    return null;
  }

  return (
    <div style={{ padding: 20 }}>
      <h3>Dev Login</h3>
      <input
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        placeholder="User ID (e.g., U001)"
        style={{ marginRight: 8 }}
      />
      <button onClick={login}>Login</button>
      {msg && <div style={{ color: "crimson", marginTop: 8 }}>{msg}</div>}
    </div>
  );
}
