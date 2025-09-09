// src/components/TransferHome.jsx
import React, { useEffect, useState } from "react";
import "../css/Home.css";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../api/fetcher";
import { useAuth } from "../auth/AuthContext";
import PageWithNav from "./PageWithNav";
import SideNav  from "./SideNav";
import Navbar from "./Navbar";
// --- helpers ---
function formatDate(d) {
  if (d == null) return "";
  const opts = { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" };
  if (typeof d === "number") {
    const ms = d < 1e12 ? d * 1000 : d;
    return new Date(ms).toLocaleString("en-IN", opts);
  }
  const parsed = Date.parse(d);
  return Number.isNaN(parsed) ? "" : new Date(parsed).toLocaleString("en-IN", opts);
}
function formatINR(amount) {
  if (amount == null) return "";
  return Number(amount).toLocaleString("en-IN", { style: "currency", currency: "INR" });
}

// show only 8 recent transfers
const RECENT_LIMIT = 6;

const tabs = [
  { key: "upi",            label: <>UPI <br /> Pay to any UPI</> },
  { key: "neft",           label: <>NEFT <br /> Rs 1 Onwards</> },
  { key: "rtgs",           label: <>RTGS <br /> Rs 2 Lakhs Onwards</> },
  { key: "imps",           label: <>IMPS <br /> Instant Transfer</> },
  { key: "beneficiaries",  label: <>Beneficiaries <br /> Add | Manage</> },
];

export default function TransferHome() {
  const { status } = useAuth(); // session-driven
  const [tab, setTab] = useState("upi");
  const [latestTransfers, setLatestTransfers] = useState([]);
  const [errMsg, setErrMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Load recent transfers for *session* user (no userId in URL)
  useEffect(() => {
    let alive = true;
    if (status !== "ok") return; // make sure "ok" matches your AuthContext

    (async () => {
      try {
        const res = await apiFetch(`/me/transactions?limit=${RECENT_LIMIT}`);
        if (res.status === 401 || res.status === 403) {
          navigate("/login", { replace: true });
          return;
        }
        if (!res.ok) throw new Error(await res.text());
        const raw = await res.json();
        const shaped = (Array.isArray(raw) ? raw : []).map((t, i) => ({
          txnId: t.txnId ?? t.transactionId ?? t.tnxId ?? t.id ?? String(i),
          recipientName: t.recipientName ?? t.name ?? t.recipient ?? t.beneficiaryName ?? "—",
          amount: Number(t.amount ?? t.txnAmount ?? t.value ?? 0),
          txnDate: t.txnDate ?? t.date ?? t.createdAt ?? t.timestamp ?? t.addedAt ?? null,
        }));
        if (alive) {
          setLatestTransfers(shaped.slice(0, RECENT_LIMIT)); // hard cap at 8
          setErrMsg("");
        }
      } catch (e) {
        console.error("fetch transfers:", e);
        if (alive) setErrMsg("Could not load latest transfers.");
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => { alive = false; };
  }, [status, navigate]);

  // Tabs navigation (session-first, no userId passed)
  const handleTab = (t) => {
    setTab(t.key);
    switch (t.key) {
      case "upi":           navigate("/payment/upi-search"); break;
      case "neft":          navigate("/payment/type=neft"); break;
      case "rtgs":          navigate("/payment/type=rtgs"); break;
      case "imps":          navigate("/payment/type=imps"); break;
      case "beneficiaries": navigate("/beneficiaries"); break;
      default: break;
    }
  };

  // Logout
  async function onLogout(e) {
    e?.preventDefault?.();
    try { await apiFetch("/auth/logout", { method: "POST" }); } catch {}
    try { localStorage.removeItem("userId"); } catch {}
    window.location.replace("/login");
  }

  // Auth gates
  if (status === "checking") return <div style={{ padding: 24 }}>Loading…</div>;
  if (status === "no") { window.location.replace("/login"); return null; }
  if (loading) return <div style={{ padding: 24 }}>Loading…</div>;

  return (
    <>
     <Navbar />
     <div className="sn-shell">
      <SideNav />
  
   
    <div className="transferpage-root">
      <div className="transferpage-purple-top" style={{ position: "relative" }}>
        <div className="transfer-heading">BUDGET BOUNTY</div>

        {/* Logout button */}
        <button
          type="button"
          onClick={onLogout}
          style={{
            position: "absolute",
            right: 16,
            top: 12,
            background: "transparent",
            border: "1px solid #ddd",
            padding: "6px 10px",
            borderRadius: 8,
            cursor: "pointer",
            zIndex: 9999,
            pointerEvents: "auto"
          }}
        >
          Logout
        </button>

        <div className="transfer-tabs">
          {tabs.map((t) => (
            <button
              key={t.key}
              className={`transfer-tab${tab === t.key ? " selected" : ""}`}
              onClick={() => handleTab(t)}
            >
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="transferpage-content">
        <div className="transfer-box">
          <div className="section-title" style={{ marginBottom: 16, marginTop: 12 }}>
            Latest Transfers
          </div>

          {errMsg ? (
            <div className="transfer-table">
              <div className="transfer-row">{errMsg}</div>
            </div>
          ) : (
            <div className="transfer-table">
              <div className="transfer-table-header">
                <span>Recipient</span>
                <span>Date</span>
                <span>Amount</span>
              </div>

              {latestTransfers.map((t, idx) => (
                <div
                  key={t.txnId || idx}
                  className="transfer-row"
                  onClick={() =>
                    navigate(`/payment/success/${t.txnId}`, { state: { transactionId: t.txnId } })
                  }
                >
                  <span className="recipient">{t.recipientName}</span>
                  <span>{formatDate(t.txnDate)}</span>
                  <span className="amt">{formatINR(t.amount)}</span>
                </div>
              ))}

              {latestTransfers.length === 0 && (
                <div className="transfer-row" style={{ opacity: 0.7 }}>
                  No recent transfers.
                </div>
              )}
            </div>
          )}

          <div
            className="section-row"
            style={{ cursor: "pointer" }}
            onClick={() => navigate(`/payment/history`)} // no :userId in path
          >
            <div className="section-title sec">Click here to view more</div>
          </div>

          <div className="secured-note">Secured by end-to-end encryption</div>
        </div>
      </div>
    </div>
    </div>
    </>
 
  );
}
