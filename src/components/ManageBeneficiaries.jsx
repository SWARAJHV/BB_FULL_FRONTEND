// src/components/ManageBeneficiaries.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import "../css/Home.css";
import "../css/ManageBeneficiaries.css";
import { apiFetch } from "../api/fetcher";
import { useAuth } from "../auth/AuthContext";
import SideNav from "./SideNav";
/** Map backend DTO -> row shape */
function mapRow(dto) {
  return {
    beneficiaryId: dto.beneficiaryId,
    name: dto.beneficiaryName,
    nickname: dto.nickname,
    accountNumber: dto.beneficiaryAccountNumber,
    ifsc: dto.ifsc,
    bank: dto.bankName,
    status: (dto.status || "").toUpperCase(),
  };
}

export default function ManageBeneficiaries() {
  const { status, user } = useAuth();                 // ✅ read session userId
  const userId = user?.userId;
  const location = useLocation();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // toast (e.g., from OTP page)
  const [toast, setToast] = useState(location.state?.toast || "");
  useEffect(() => {
    if (location.state?.toast) {
      // prevent re-show on refresh
      window.history.replaceState({}, document.title);
      const t = setTimeout(() => setToast(""), 2800);
      return () => clearTimeout(t);
    }
  }, [location.state?.toast]);

  // Edit modal state
  const [editModal, setEditModal] = useState({
    open: false,
    row: null,
    value: "",
    busy: false,
    error: "",
  });

  // Delete modal state
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    row: null,
    busy: false,
    error: "",
  });

  /* ---------------- API (session-scoped via userId path) ---------------- */
  async function fetchList() {
    if (!userId) return;
    setLoading(true);
    setErr("");
    try {
      const res = await apiFetch(`/users/${encodeURIComponent(userId)}/beneficiaries`);
      if (!res.ok) throw new Error(`Fetch failed (${res.status})`);
      const data = await res.json();
      setRows((Array.isArray(data) ? data : []).map(mapRow));
    } catch (e) {
      setErr(e.message || "Failed to load beneficiaries");
    } finally {
      setLoading(false);
    }
  }

  async function submitEditNickname() {
    if (!editModal.row || !userId) return;
    const nickname = (editModal.value || "").trim();
    if (nickname.length === 0) {
      setEditModal((m) => ({ ...m, error: "Nickname cannot be empty." }));
      return;
    }
    try {
      setEditModal((m) => ({ ...m, busy: true, error: "" }));
      const beneficiaryId = editModal.row.beneficiaryId;

      // Backend expects plain text body (@RequestBody String nickname)
      const res = await apiFetch(
        `/users/${encodeURIComponent(userId)}/beneficiaries/${encodeURIComponent(beneficiaryId)}/nickname`,
        {
          method: "PATCH",
          body: nickname,
          headers: { "Content-Type": "text/plain" },
        }
      );

      if (!res.ok) {
        let msg = `Update failed (${res.status})`;
        try {
          const txt = await res.text();
          if (txt) {
            try {
              const j = JSON.parse(txt);
              msg = j?.error || txt;
            } catch {
              msg = txt;
            }
          }
        } catch {}
        throw new Error(msg);
      }

      setRows((prev) =>
        prev.map((r) =>
          r.beneficiaryId === beneficiaryId ? { ...r, nickname } : r
        )
      );
      closeModals();
    } catch (e) {
      setEditModal((m) => ({ ...m, busy: false, error: e.message || "Failed to update." }));
    }
  }

  async function confirmDelete() {
    if (!deleteModal.row || !userId) return;
    try {
      setDeleteModal((m) => ({ ...m, busy: true, error: "" }));
      const beneficiaryId = deleteModal.row.beneficiaryId;

      const res = await apiFetch(
        `/users/${encodeURIComponent(userId)}/beneficiaries/${encodeURIComponent(beneficiaryId)}`,
        { method: "DELETE" }
      );

      if (!(res.ok || res.status === 204)) {
        let msg = `Delete failed (${res.status})`;
        try {
          const txt = await res.text();
          if (txt) {
            try {
              const j = JSON.parse(txt);
              msg = j?.error || txt;
            } catch {
              msg = txt;
            }
          }
        } catch {}
        throw new Error(msg);
      }

      setRows((prev) => prev.filter((r) => r.beneficiaryId !== beneficiaryId));
      closeModals();
    } catch (e) {
      setDeleteModal((m) => ({ ...m, busy: false, error: e.message || "Failed to delete." }));
    }
  }

  /* -------------- Modal helpers -------------- */
  function openEdit(row) {
    setEditModal({ open: true, row, value: row.nickname || "", busy: false, error: "" });
  }
  function openDelete(row) {
    setDeleteModal({ open: true, row, busy: false, error: "" });
  }
  function closeModals() {
    setEditModal({ open: false, row: null, value: "", busy: false, error: "" });
    setDeleteModal({ open: false, row: null, busy: false, error: "" });
  }

  // Optionally allow Esc to close modals and Enter to submit edit
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") closeModals();
      if (e.key === "Enter" && editModal.open && !editModal.busy) submitEditNickname();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editModal.open, editModal.busy]); // eslint-disable-line react-hooks/exhaustive-deps

  // Load list when session is ready
  useEffect(() => {
    if (status !== 'ok') return; 
    if (status === "ok" && userId) fetchList();
  }, [status, userId]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeCount = useMemo(() => rows.filter((r) => r.status === "ACTIVE").length, [rows]);

  // Auth gates
  if (status === "checking") return <div className="bb-loading">Loading…</div>;
  if (status === "no") { window.location.href = "/login"; return null; }

  return (
    <div className="sn-shell">
          <SideNav />
    <div className="transferpage-root">
      <div className="transferpage-purple-top">
        <div className="transfer-heading">BENEFICIARIES</div>
      </div>

      <div className="transferpage-content">
        <div className="transfer-box bb-card">
          <div className="bb-header">
            <div className="bb-title">Beneficiary List</div>
            <div className="bb-stats">
              <span>Total: {rows.length}</span>
              <span>Active: {activeCount}</span>
            </div>
          </div>

          {toast && <div className="bb-toast">✅ {toast}</div>}
          {err && <div className="bb-error">⚠️ {err}</div>}

          {loading ? (
            <div className="bb-loading">Loading beneficiaries…</div>
          ) : (
            <div className="bb-table-wrap">
              <table className="bb-table">
                <thead>
                  <tr>
                    <th className="col-name">NAME</th>
                    <th className="col-nick">NICKNAME</th>
                    <th className="col-acct">ACCOUNT NO.</th>
                    <th className="col-ifsc">IFSC</th>
                    <th className="col-bank">BANK</th>
                    <th className="col-status">STATUS</th>
                    <th className="col-actions">ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.beneficiaryId}>
                      <td className="bb-name bb-clip">{r.name || "-"}</td>
                      <td className="bb-clip">{r.nickname || "-"}</td>
                      <td className="mono nowrap">{r.accountNumber || "-"}</td>
                      <td className="mono nowrap">{r.ifsc || "-"}</td>
                      <td className="nowrap bb-clip">{r.bank || "-"}</td>
                      <td>
                        <span
                          className={`status-pill ${
                            r.status === "ACTIVE"
                              ? "ok"
                              : r.status?.startsWith("PENDING")
                              ? "pending"
                              : "warn"
                          }`}
                        >
                          {r.status || "-"}
                        </span>
                      </td>
                      <td>
                        <div className="bb-actions">
                          <button className="btn ghost" onClick={() => openEdit(r)}>
                            Edit
                          </button>
                          <button className="btn danger" onClick={() => openDelete(r)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={7} className="bb-empty">
                        No beneficiaries yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          <div className="secured-note">Secured by end-to-end encryption</div>
        </div>
      </div>

      {/* ---------- Edit Nickname Modal ---------- */}
      {editModal.open && (
        <div className="modal-backdrop" onClick={closeModals}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Edit Nickname</div>
              <button className="modal-x" onClick={closeModals} aria-label="Close">
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="field">
                <label className="label">Beneficiary</label>
                <div className="value">{editModal.row?.name}</div>
              </div>
              <div className="field">
                <label className="label">Nickname</label>
                <input
                  className="input"
                  type="text"
                  maxLength={30}
                  placeholder="Enter nickname"
                  value={editModal.value}
                  onChange={(e) =>
                    setEditModal((m) => ({ ...m, value: e.target.value, error: "" }))
                  }
                />
                {editModal.error && <div className="field-error">{editModal.error}</div>}
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn ghost" onClick={closeModals} disabled={editModal.busy}>
                Cancel
              </button>
              <button
                className="btn primary"
                onClick={submitEditNickname}
                disabled={editModal.busy}
              >
                {editModal.busy ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Delete Confirmation Modal ---------- */}
      {deleteModal.open && (
        <div className="modal-backdrop" onClick={closeModals}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Delete Beneficiary</div>
              <button className="modal-x" onClick={closeModals} aria-label="Close">
                ×
              </button>
            </div>

            <div className="modal-body">
              <div className="confirm-note">
                This action will remove the beneficiary from your saved list.
              </div>
              <div className="details-grid">
                <div className="d-label">Name</div>
                <div className="d-value">{deleteModal.row?.name}</div>
                <div className="d-label">Nickname</div>
                <div className="d-value">{deleteModal.row?.nickname || "-"}</div>
                <div className="d-label">Account No.</div>
                <div className="d-value mono">{deleteModal.row?.accountNumber}</div>
                <div className="d-label">IFSC</div>
                <div className="d-value mono">{deleteModal.row?.ifsc}</div>
                <div className="d-label">Bank</div>
                <div className="d-value">{deleteModal.row?.bank}</div>
                <div className="d-label">Status</div>
                <div className="d-value">
                  <span
                    className={`status-pill ${
                      deleteModal.row?.status === "ACTIVE"
                        ? "ok"
                        : deleteModal.row?.status?.startsWith("PENDING")
                        ? "pending"
                        : "warn"
                    }`}
                  >
                    {deleteModal.row?.status}
                  </span>
                </div>
              </div>
              {deleteModal.error && <div className="field-error">{deleteModal.error}</div>}
            </div>

            <div className="modal-actions">
              <button className="btn ghost" onClick={closeModals} disabled={deleteModal.busy}>
                Cancel
              </button>
              <button className="btn danger" onClick={confirmDelete} disabled={deleteModal.busy}>
                {deleteModal.busy ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </div>
  );
}
