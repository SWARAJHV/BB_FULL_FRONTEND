import React, { useEffect, useMemo, useState } from "react";
import "../css/History.css";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../api/fetcher";
import { useAuth } from "../auth/AuthContext";

function formatDate(dateString) {
  if (!dateString) return "";
  const d = new Date(dateString);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatINR(amount) {
  if (amount == null) return "";
  if (typeof amount === "string" && amount.startsWith("Rp")) return amount;
  return Number(amount).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });
}

export default function TransactionHistory() {
  const navigate = useNavigate();
  const { status, user } = useAuth();
  const userId = user?.userId ?? "";

  const [transactions, setTransactions] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const itemsPerPage = 8;
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let alive = true;
    if (status === "checking") return;

    (async () => {
      try {
        setLoading(true);
        setErr("");

        if (!userId) throw new Error("No user in session. Please log in again.");

        const res = await apiFetch(`/payment/history/${encodeURIComponent(userId)}`);
        if (res.status === 401 || res.status === 403) {
          window.location.replace("/login");
          return;
        }
        if (!res.ok) {
          const text = await res.text().catch(() => "");
          throw new Error(text || `Server error (${res.status})`);
        }

        const data = await res.json();
        if (!alive) return;

        const list = Array.isArray(data) ? data : [];
        setTransactions(list);
        setCurrentPage(1);
      } catch (e) {
        if (!alive) return;
        console.error("Failed to fetch history:", e);
        setErr(e?.message || "Failed to load transactions.");
        setTransactions([]);
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => { alive = false; };
  }, [status, userId]);

  const totalPages = Math.max(1, Math.ceil(transactions.length / itemsPerPage));
  const currentItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return transactions.slice(start, start + itemsPerPage);
  }, [transactions, currentPage]);

  if (status === "checking") return <div style={{ padding: 24 }}>Loading…</div>;
  if (status === "no") { window.location.replace("/login"); return null; }

  return (
    <div className="history-root">
      <div className="history-top" style={{ position: "relative" }}>
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          aria-label="Go back"
          style={{
            position: "absolute",
            left: 16,
            top: "50%",
            transform: "translateY(-50%)",
            background: "rgba(255,255,255,0.15)",
            border: "1px solid rgba(255,255,255,0.35)",
            color: "#fff",
            padding: "6px 10px",
            borderRadius: 10,
            cursor: "pointer",
            fontSize: 14
          }}
        >
          ← Back
        </button>

        <h2 className="history-heading" style={{ textAlign: "center" }}>
          Transaction History
        </h2>
      </div>

      <div className="history-bot">
        <div className="history-table">
          <div className="history-table-header">
            <span>Recipient</span>
            <span>Date</span>
            <span>Amount</span>
            <span>Type</span>
          </div>
        </div>

        {loading ? (
          <div className="no-data">Loading…</div>
        ) : err ? (
          <div className="no-data" style={{ color: "#c00" }}>{err}</div>
        ) : currentItems.length === 0 ? (
          <div className="no-data">No transactions found</div>
        ) : (
          currentItems.map((t, idx) => {
            let statusClass = "";
            if (t.status === "Success") statusClass = "success";
            else if (t.status === "Failed") statusClass = "failed";
            else if (t.status === "Pending") statusClass = "pending";

            const txnId = t.txnId || t.transactionId || t.id || idx;

            return (
              <div
                key={txnId}
                className={`history-row ${statusClass}`}
                onClick={() =>
                  navigate(`/payment/success/${txnId}`, {
                    state: { transactionId: txnId },
                  })
                }
              >
                <span className="recipient">
                  <img
                    className={t.type === "bank" ? "mini-bank" : "mini-avatar"}
                    src={t.img || "https://cdn-icons-png.flaticon.com/512/847/847969.png"}
                    alt={t.name || t.recipient || "recipient"}
                  />
                  {t.name || t.recipient || t.recipientName || "—"}
                </span>
                <span>{formatDate(t.date || t.txnDate || t.createdAt)}</span>
                <span className={`amt ${statusClass}`}>{formatINR(t.amount)}</span>
                <span className={`type ${statusClass}`}>{t.type || t.txnType || "N/A"}</span>
              </div>
            );
          })
        )}
      </div>

      {!loading && !err && transactions.length > itemsPerPage && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
          >
            Prev
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
