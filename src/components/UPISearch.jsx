import React, { useEffect, useState, useMemo, useRef } from "react";
import "../css/UPISearch.css";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../api/fetcher";
import { useAuth } from "../auth/AuthContext";
import SideNav from "./SideNav";
function formatINR(a) {
  if (a == null || a === "") return "";
  return Number(a).toLocaleString("en-IN", { style: "currency", currency: "INR" });
}

export default function UpiSearch() {
  const { status, user } = useAuth(); // session info only; don't send userId unless we must
  const navigate = useNavigate();
  const boxRef = useRef(null);

  const [q, setQ] = useState("");
  const [err, setErr] = useState("");
  const [open, setOpen] = useState(false);
  const [upiTxns, setUpiTxns] = useState([]);
  const upiPattern = /^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/;

  // Derive a deduped list for suggestions
  const upiList = useMemo(() => {
    const seen = new Set();
    const rows = [];
    for (const t of upiTxns) {
      const upi = (t.upiAddress || "").trim();
      if (!upi || seen.has(upi)) continue;
      seen.add(upi);
      rows.push({
        upi,
        name: t.receiverName || t.recipientName || t.recipient || "Unknown",
      });
    }
    return rows;
  }, [upiTxns]);

  // Filter by query (case-insensitive), prioritize startsWith, max 8
  const suggestions = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    const matched = upiList.filter(
      (x) => x.upi.toLowerCase().includes(s) || x.name.toLowerCase().includes(s)
    );
    matched.sort((a, b) => {
      const aS = a.upi.toLowerCase().startsWith(s) ? -1 : 0;
      const bS = b.upi.toLowerCase().startsWith(s) ? -1 : 0;
      return aS - bS || a.upi.localeCompare(b.upi);
    });
    return matched.slice(0, 8);
  }, [q, upiList]);

  const pick = (item) => {
    setQ(item.upi);
    setOpen(false);
    setErr("");
  };

  const goPay = async () => {
    const to = q.trim();
    if (!upiPattern.test(to)) return;

    try {
      const res = await apiFetch(`/upi/exists?upi=${encodeURIComponent(to)}`);
      if (res.status === 401 || res.status === 403) {
        window.location.replace("/login");
        return;
      }
       if (!res.ok) throw new Error("exists check failed");
      const exists = await res.json(); // true/false
      if (!exists) {
        setOpen(false);
        setErr("UPI Address does not exist");
        return;
      }
    } catch {
      setOpen(false);
      setErr("Could not verify UPI. Please try again.");
      return;
    }

    const match = upiList.find((x) => x.upi.toLowerCase() === to.toLowerCase());
    const name = match?.name?.trim();
    const qs = new URLSearchParams({ to });
    if (name) qs.set("name", name);
    navigate(`/payment/type=upi?${qs.toString()}`, {
      state: { toUpi: to, toName: name || undefined },
    });
  };

  // Load previous UPI transfers once (session-friendly)
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        // Prefer a session-scoped endpoint if available
        let res = await apiFetch(`/me/upi/list`);
        if (res.status === 401 || res.status === 403) {
          window.location.replace("/login");
          return;
        }

        // If your backend doesn't have /me/upi/list yet, fall back to /upi/list/{userId}
        if (res.status === 404 && user?.userId) {
          res = await apiFetch(`/upi/list/${encodeURIComponent(user.userId)}`);
        }

        if (!res.ok) throw new Error("fetch failed");
        const list = await res.json();
        if (!cancelled) setUpiTxns(Array.isArray(list) ? list : []);
      } catch {
        if (!cancelled) setUpiTxns([]);
      }
    })();

    return () => { cancelled = true; };
  }, [user?.userId]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const onOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("touchstart", onOutside, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("touchstart", onOutside);
    };
  }, []);

  // Auth gates
  if (status === "checking") {
    return (
      <div className="transferpage-root">
        <div className="transferpage-purple-top">
          <div className="transfer-heading">UPI SEARCH</div>
        </div>
        <div className="transferpage-content"><div>Loading…</div></div>
      </div>
    );
  }
  if (status === "no") {
    window.location.replace("/login");
    return null;
  }

  const AVATAR = "https://cdn-icons-png.flaticon.com/512/847/847969.png";

  return (
    <div className="sn-shell">
          <SideNav />
    <div className="transferpage-root">
      <div className="transferpage-purple-top">
        <div className="transfer-heading">UPI SEARCH</div>
      </div>

      <div className="transferpage-content">
        <div className="transfer-box">
          <div className="section-title" style={{ margin: "6px 0 10px" }}>Search UPI ID</div>

          <div
            ref={boxRef}
            style={{ position: "relative", display: "flex", gap: 8, alignItems: "center" }}
          >
            <input
              value={q}
              onChange={(e) => { setQ(e.target.value); setOpen(true); setErr(""); }}
              onFocus={() => setOpen(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && upiPattern.test((q || "").trim())) {
                  e.preventDefault();
                  setOpen(false);
                  goPay();
                }
              }}
              placeholder="e.g., rahul@bank"
              style={{
                flex: 1,
                padding: "12px 14px",
                borderRadius: 10,
                border: "1px solid #d8cdfa",
                outline: "none",
                fontSize: 15,
              }}
            />

            <button
              onClick={goPay}
              disabled={!upiPattern.test((q || "").trim())}
              style={{
                border: "none",
                width: "15%",
                background: upiPattern.test((q || "").trim()) ? "#682dbd" : "#bdb5db",
                color: "#fff",
                borderRadius: 10,
                padding: "10px 16px",
                fontWeight: 700,
                fontSize: "22px",
                cursor: upiPattern.test((q || "").trim()) ? "pointer" : "not-allowed",
              }}
            >
              Pay
            </button>

            {open && q.trim() && suggestions.length > 0 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 20,
                  left: 0,
                  right: 0,
                  top: "100%",
                  marginTop: 6,
                  background: "#fff",
                  border: "1px solid #e8e3ff",
                  borderRadius: 12,
                  boxShadow: "0 8px 28px rgba(80,60,150,0.12)",
                  maxHeight: 260,
                  overflowY: "auto",
                }}
              >
                {suggestions.map((s) => (
                  <div
                    key={s.upi}
                    className="transfer-row"
                    style={{ margin: 0, border: "none", cursor: "pointer" }}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pick(s)}
                  >
                    <span className="recipient">
                      <img className="mini-avatar" src={AVATAR} alt={s.name} />
                      {s.name}
                    </span>
                    <span>{s.upi}</span>
                    <span></span>
                  </div>
                ))}
              </div>
            )}

            {open && q.trim() && suggestions.length === 0 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 20,
                  left: 0,
                  right: 0,
                  top: "100%",
                  marginTop: 6,
                  background: "#fff",
                  border: "1px solid #e8e3ff",
                  borderRadius: 12,
                  boxShadow: "0 8px 28px rgba(80,60,150,0.12)",
                  padding: "10px 12px",
                  color: "#757575",
                }}
              >
                No matches
              </div>
            )}
          </div>

          {err && <div className="searchError">{err}</div>}

          <div className="section-title" style={{ marginBottom: 8, marginTop: 10 }}>
            Recent UPI Transfers
          </div>
          <div className="transfer-table">
            <div className="transfer-table-header">
              <span>Recipient</span>
              <span>UPI Address</span>
              <span>Amount</span>
            </div>

            {upiTxns.length === 0 && (
              <div className="transfer-row" style={{ cursor: "default" }}>
                <span className="recipient">No UPI transfers yet</span>
                <span></span>
                <span className="amt"></span>
              </div>
            )}

            {upiTxns.slice(0, 6).map((t, idx) => {
              const to = (t.upiAddress || "").trim();
              const nm = (t.receiverName || t.recipientName || t.recipient || "").trim();
              return (
                <div
                  key={idx}
                  className="transfer-row"
                  onClick={() => {
                    if (!to) return;
                    const qs = new URLSearchParams({ to });
                    if (nm) qs.set("name", nm);
                    navigate(`/payment/type=upi?${qs.toString()}`, {
                      state: { toUpi: to, toName: nm || undefined },
                    });
                  }}
                >
                  <span className="recipient">
                    <img className="mini-avatar" src={AVATAR} alt={nm || "recipient"} />
                    {nm || "Unknown"}
                  </span>
                  <span>{to}</span>
                  <span className="amt">{formatINR(t.amount)}</span>
                </div>
              );
            })}
          </div>

          <div className="secured-note">Secured by end-to-end encryption</div>
        </div>
      </div>
    </div>
    </div>
  );
}
