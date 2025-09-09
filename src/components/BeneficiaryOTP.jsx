// src/components/BeneficiaryOTP.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../api/fetcher";
import { useAuth } from "../auth/AuthContext";

const RESEND_COOLDOWN_SECONDS = 30;

export default function BeneficiaryOTP() {
  const { status } = useAuth();              // session gate
  const { beneficiaryId: idFromParams } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  // Resolve beneficiaryId from route or navigation state
  const beneficiaryId = useMemo(
    () => idFromParams || state?.beneficiaryId || "",
    [idFromParams, state?.beneficiaryId]
  );

  // UI state
  const [otp, setOtp] = useState("");
  const [msg, setMsg] = useState("");     // info
  const [error, setError] = useState(""); // validation/errors
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");

  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // ----- Auth gates (no hooks below this point depend on these branches) -----
  if (status === "checking") return <div>Loading…</div>;
  if (status === "no") { window.location.href = "/login"; return null; }

  // Fetch masked destinations (session-scoped); ignore if endpoint not present
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await apiFetch(`/me/otp/destinations`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!alive) return;
        setEmail(data?.email ?? data?.Email ?? "");
        setMobile(data?.mobileNumber ?? data?.mobile ?? "");
      } catch {
        if (!alive) return;
        setEmail("");
        setMobile("");
      }
    })();
    return () => { alive = false; };
  }, []);

  // Cooldown ticker
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  // Optional: auto-resend once on mount if you came here directly (comment out if not needed)
  useEffect(() => {
    if (!beneficiaryId) return;
    // Auto-resend once to ensure a fresh code if you deep-linked here
    // handleResend({ force: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beneficiaryId]);

  // Resend OTP (correct endpoint; no body)
  const handleResend = async ({ force = false } = {}) => {
    if ((cooldown > 0 && !force) || !beneficiaryId) return;

    try {
      setIsResending(true);
      setMsg("");
      setError("");

      const res = await apiFetch(`/me/beneficiaries/${encodeURIComponent(beneficiaryId)}/resend-otp`, {
        method: "POST",
      });

      const txt = await res.text().catch(() => "");
      if (!res.ok) {
        setMsg(txt || "Failed to resend OTP. Please try again.");
        return;
      }
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setMsg(txt || "A new OTP has been sent.");
    } catch {
      setMsg("An error occurred while resending OTP.");
    } finally {
      setIsResending(false);
    }
  };

  // Submit OTP (session-scoped)
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setMsg("");

    if (!otp || !/^\d{6}$/.test(String(otp))) {
      setError("Enter the 6-digit OTP.");
      return;
    }
    if (!beneficiaryId) {
      setError("Missing beneficiary reference. Please start again.");
      return;
    }

    try {
      setIsVerifying(true);

      const res = await apiFetch(`/me/beneficiaries/verify-otp`, {
        method: "POST",
        body: JSON.stringify({ beneficiaryId, otp }),
      });

      if (res.status === 417) {
        setError("Incorrect or expired OTP. Please try again.");
        setOtp("");
        return;
      }
      if (!res.ok) {
        // try to surface error message
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Verification failed (${res.status})`);
      }

      navigate(`/beneficiaries/success/${encodeURIComponent(beneficiaryId)}`, {
        replace: true,
        state: { beneficiaryId }
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="rtgs-hero">
      <div className="rtgs-container">
        <div className="rtgs-header">
          <h2>Verify Beneficiary</h2>
        </div>

        <form className="rtgs-form" onSubmit={submit}>
          {(beneficiaryId || email || mobile) && (
            <span className="balance">
              {(email || mobile) && (
                <span className="balance-amt" style={{ fontSize: 14, marginRight: 12 }}>
                  An OTP has been sent to:&nbsp;
                  {email ? maskEmail(email) : ""}
                  {email && mobile ? " & " : ""}
                  {mobile ? maskPhone(mobile) : ""}
                </span>
              )}
            </span>
          )}

          <input
            type="text"
            className="form-field"
            placeholder="Enter 6-digit OTP"
            maxLength={6}
            value={otp}
            inputMode="numeric"
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            disabled={isVerifying}
          />

          {error && <p className="error">{error}</p>}
          {/* {msg && !error && <div className="message" style={{ marginTop: 8 }}>{msg}</div>} */}

          <div style={{ margin: "8px 0 16px" }}>
            <button
              type="button"
              className="submit-btn"
              onClick={() => handleResend()}
              disabled={cooldown > 0 || isResending || !beneficiaryId}
              style={{ width: "auto", marginRight: 8 }}
            >
              {cooldown > 0 ? `Resend OTP in ${cooldown}s` : "Resend OTP"}
            </button>
          </div>

          <button
            type="submit"
            className={`submit-btn ${isVerifying ? "disabled" : "active"}`}
            disabled={isVerifying}
          >
            {isVerifying ? "Verifying..." : "Verify & Add"}
          </button>
        </form>
      </div>
    </div>
  );
}

/* ---------- helpers ---------- */
function maskEmail(email) {
  if (!email || !email.includes("@")) return email || "";
  const [local, domain] = email.split("@");
  if (local.length <= 2) return `${local[0] || ""}****@${domain}`;
  return `${local.slice(0, 2)}****@${domain}`;
}
function maskPhone(num) {
  if (!num) return "";
  const digits = String(num).replace(/\D/g, "");
  if (digits.length <= 4) return "*".repeat(digits.length);
  return `${"*".repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`;
}
