// src/components/CreateBeneficiary.jsx
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../css/Home.css";
import "../css/CreateBeneficiary.css";
import { apiFetch } from "../api/fetcher";
import { useAuth } from "../auth/AuthContext";
import SideNav  from "./SideNav";

function toDto(f) {
  return {
    beneficiaryName: f.beneficiaryName?.trim(),
    nickname: f.nickname?.trim(),
    beneficiaryAccountNumber: f.beneficiaryAccountNumber?.trim(),
  };
}

export default function CreateBeneficiary() {
  const { status, user } = useAuth();            // <-- use userId from session
  const userId = user?.userId;
  const navigate = useNavigate();

  // ---- HOOKS MUST BE UNCONDITIONAL: keep these before any early return ----
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);             // for preview step
  const [proceeding, setProceeding] = useState(false); // for "Proceed to OTP"

  const [form, setForm] = useState({
    beneficiaryName: "",
    beneficiaryAccountNumber: "",
    nickname: "",
  });
  const [errors, setErrors] = useState({});

  const [preview, setPreview] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const valid = useMemo(() => {
    const e = {};
    if (!form.beneficiaryName?.trim()) e.beneficiaryName = "Beneficiary name is required.";
    const acct = form.beneficiaryAccountNumber?.trim();
    if (!acct) e.beneficiaryAccountNumber = "Account number is required.";
    else if (!/^\d{6,18}$/.test(acct)) e.beneficiaryAccountNumber = "Enter a valid account number (6–18 digits).";
    return { ok: Object.keys(e).length === 0, e };
  }, [form]);

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function handleContinue(e) {
    e.preventDefault();
    const { ok, e: errs } = valid;
    setErrors(errs);
    if (!ok) return;

    setBusy(true);
    setMsg(null);
    try {
      // session-checked controller: /users/{userId}/beneficiaries/preview
      const res = await apiFetch(`/users/${encodeURIComponent(userId)}/beneficiaries/preview`, {
        method: "POST",
        body: JSON.stringify(toDto(form)),
      });
      if (!res.ok) {
        let m = `Preview failed (${res.status})`;
        try {
          const txt = await res.text();
          if (txt) { try { const j = JSON.parse(txt); m = j?.error || txt; } catch { m = txt; } }
        } catch {}
        throw new Error(m);
      }
      const p = await res.json();
      setPreview(p);
      setConfirmOpen(true);
    } catch (err) {
      setErrors({ submit: err.message || "Name is not mapped to this account number. Please check again." });
    } finally {
      setBusy(false);
    }
  }

  async function handleProceedToOtp(e) {
    e.preventDefault();
    setMsg(null);
    setProceeding(true);
    try {
      // session-checked controller: /users/{userId}/beneficiaries/start-otp
      const res = await apiFetch(`/users/${encodeURIComponent(userId)}/beneficiaries/start-otp`, {
        method: "POST",
        body: JSON.stringify(toDto(form)),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Failed to start verification (${res.status})`);
      }

      const data = await res.json(); // { beneficiaryId, message }
      const { beneficiaryId } = data || {};
      if (!beneficiaryId) throw new Error("Missing beneficiaryId in response.");

      setConfirmOpen(false);
      navigate(`/beneficiaries/otp/${encodeURIComponent(beneficiaryId)}`, {
        state: { beneficiaryId }
      });
    } catch (err) {
      setMsg(err.message || "Could not start OTP.");
    } finally {
      setProceeding(false);
    }
  }

  const closeConfirm = () => { setConfirmOpen(false); setPreview(null); };

  // ---- AUTH GATES rendered in JSX (not before hooks) ----
  if (status === "checking") return <div>Loading…</div>;
  if (status === "no") { window.location.href = "/login"; return null; }

  return (
    <div className="sn-shell">
      <SideNav />
    <div className="transferpage-root">
      <div className="transferpage-purple-top">
        <div className="transfer-heading">BENEFICIARIES</div>
      </div>

      <div className="transferpage-content">
        <div className="transfer-box cb-card">
          <div className="cb-header">
            <div className="section-title">Create Beneficiary</div>
            <div className="cb-subtitle">Add a new payee for quick transfers. We’ll detect the IFSC & bank automatically.</div>
          </div>

          {(errors.submit || msg) && <div className="cb-error">⚠️ {errors.submit || msg}</div>}

          <form className="cb-form" onSubmit={handleContinue}>
            <div className="cb-row">
              <div className="cb-field">
                <label className="cb-label">Beneficiary Name <span className="req">*</span></label>
                <input
                  className={`cb-input ${errors.beneficiaryName ? "has-error" : ""}`}
                  type="text"
                  placeholder="e.g., Riya Sharma"
                  value={form.beneficiaryName}
                  onChange={e => update("beneficiaryName", e.target.value)}
                />
                {errors.beneficiaryName && <div className="cb-field-error">{errors.beneficiaryName}</div>}
              </div>

              <div className="cb-field">
                <label className="cb-label">Nickname</label>
                <input
                  className="cb-input"
                  type="text"
                  placeholder="Optional"
                  value={form.nickname}
                  onChange={e => update("nickname", e.target.value)}
                />
              </div>
            </div>

            <div className="cb-row">
              <div className="cb-field full">
                <label className="cb-label">Beneficiary Account Number <span className="req">*</span></label>
                <input
                  className={`cb-input ${errors.beneficiaryAccountNumber ? "has-error" : ""}`}
                  type="text"
                  inputMode="numeric"
                  placeholder="e.g., 123456789012"
                  value={form.beneficiaryAccountNumber}
                  onChange={e => update("beneficiaryAccountNumber", e.target.value.replace(/\s+/g, ""))}
                />
                {errors.beneficiaryAccountNumber && (
                  <div className="cb-field-error">{errors.beneficiaryAccountNumber}</div>
                )}
                <div className="cb-hint">We’ll resolve IFSC and bank from this account on the next step.</div>
              </div>
            </div>

            <div className="cb-actions">
              <button type="button" className="btn ghost" onClick={() => navigate(-1)} disabled={busy}>
                Cancel
              </button>
              <button type="submit" className="btn primary" disabled={busy}>
                {busy ? "Checking…" : "Continue"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {confirmOpen && (
        <div className="modal-backdrop" onClick={closeConfirm}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Confirm Beneficiary Details</div>
              <button className="modal-x" onClick={closeConfirm} aria-label="Close">×</button>
            </div>
            <div className="modal-body">
              <div className="details-grid">
                <div className="d-label">Beneficiary</div>
                <div className="d-value">{preview?.beneficiaryName || "-"}</div>

                <div className="d-label">Nickname</div>
                <div className="d-value">{preview?.nickname || "-"}</div>

                <div className="d-label">Account No.</div>
                <div className="d-value mono">{preview?.beneficiaryAccountNumber || "-"}</div>

                <div className="d-label">IFSC</div>
                <div className="d-value mono">{preview?.ifsc || "-"}</div>

                <div className="d-label">Bank</div>
                <div className="d-value">{preview?.bankName || "-"}</div>
              </div>
              <div className="cb-hint" style={{ marginTop: 8 }}>
                We’ll send an OTP on the next step to finish adding this beneficiary.
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn ghost" onClick={closeConfirm}>
                Go Back
              </button>
              <button className="btn primary" onClick={handleProceedToOtp} disabled={proceeding}>
                {proceeding ? "Starting…" : "Proceed to OTP"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </div>
  );
}
