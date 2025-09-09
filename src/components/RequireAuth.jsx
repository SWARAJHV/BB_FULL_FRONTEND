import React, { useEffect, useState } from "react";
import { apiFetch } from "../api/fetcher";

export default function RequireAuth({ children }) {
  const [status, setStatus] = useState("checking"); // checking | ok | no

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await apiFetch('/auth/me');
        if (!alive) return;
        setStatus(res.ok ? "ok" : "no");
      } catch {
        if (alive) setStatus("no");
      }
    })();
    return () => { alive = false; };
  }, []);

  if (status === "checking") return <div style={{ padding: 24 }}>Loading…</div>;
  if (status === "no") { window.location.href = '/login'; return null; }
  return children;
}
