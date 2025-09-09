// src/hooks/useSessionUser.js
import { useEffect, useState } from "react";
import { apiFetch } from "../api/fetcher";

export default function useSessionUser() {
  const [user, setUser] = useState(null);     // e.g. { userId, email?, name? }
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        // '/auth/me' returns { userId } in your backend
        const res = await apiFetch("/auth/me");
        if (!res.ok) {
          if (alive) { setUser(null); setError("Unauthenticated"); }
          return;
        }
        const data = await res.json(); // { userId }
        console.log("---------------Session user data:", data);
        if (alive) { setUser(data); setError(""); }
      } catch (e) {
        if (alive) { setUser(null); setError(e.message || "Failed to load session"); }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  const email = user?.email ?? null;
  return { user, loading, error, isAuthed: !!user?.userId ,email};
}
