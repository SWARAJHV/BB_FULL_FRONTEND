// src/components/OTP.jsx
import React, { useEffect, useMemo, useState } from "react";
import "../css/rtgs.css";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { apiFetch } from "../api/fetcher";
import { useAuth } from "../auth/AuthContext";

const RESEND_COOLDOWN_SECONDS = 30;

export default function OTP() {
  const navigate = useNavigate();
  const location = useLocation();
  const { transactionId: txnIdFromParams } = useParams();

  // ✅ we DO need userId for your legacy endpoints
  const { status, user } = useAuth();
  const sessionUserId = user?.userId || null;

  // txnId may come via URL or navigation state
  const transactionId = useMemo(
    () => txnIdFromParams || location.state?.transactionId || "",
    [txnIdFromParams, location.state?.transactionId]
  );

  const [userId, setUserId] = useState(sessionUserId || localStorage.getItem("userId") || "");
  const [otp, setOtp] = useState("");
  const [msg, setMsg] = useState(null);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");

  // ---- Auth gate ----
  if (status === "checking") {
    return (
      <div className="rtgs-hero">
        <div className="rtgs-container"><div>Loading…</div></div>
      </div>
    );
  }
  if (status === "no") {
    window.location.replace("/login");
    return null;
  }

  // ensure userId from session if not present yet
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        if (sessionUserId) {
          if (alive) {
            setUserId(sessionUserId);
            localStorage.setItem("userId", sessionUserId);
          }
          return;
        }
        const res = await apiFetch("/auth/me");
        if (res.ok) {
          const j = await res.json();
          if (alive) {
            setUserId(j.userId || "");
            if (j.userId) localStorage.setItem("userId", j.userId);
          }
        } else {
          // fall back to localStorage or go to login
          const fromLs = localStorage.getItem("userId");
          if (alive) {
            if (fromLs) setUserId(fromLs);
            else window.location.replace("/login");
          }
        }
      } catch {
        const fromLs = localStorage.getItem("userId");
        if (alive) {
          if (fromLs) setUserId(fromLs);
          else window.location.replace("/login");
        }
      }
    })();
    return () => { alive = false; };
  }, [sessionUserId]);

  useEffect(() => {
    if (!transactionId) setMsg("Missing transaction id. Please restart the transfer.");
  }, [transactionId]);

  // Fetch masked destinations (legacy: /getOtpDetails/{userId})
  useEffect(() => {
    if (!userId) return;
    let alive = true;
    (async () => {
      try {
        const res = await apiFetch(`/getOtpDetails/${encodeURIComponent(userId)}`);
        const data = res.ok ? await res.json() : {};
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
  }, [userId]);

  // Validation
  const computeErrors = (otpVal, txn, uid) => {
    const e = {};
    if (!otpVal || !/^\d{6}$/.test(String(otpVal).trim())) e.otp = "Enter the 6-digit OTP.";
    if (!txn) e.transactionId = "Missing transaction id.";
    if (!uid) e.userId = "Missing user id.";
    return e;
  };
  useEffect(() => {
    const e = computeErrors(otp, transactionId, userId);
    setErrors(e);
    setIsFormValid(Object.keys(e).length === 0);
  }, [otp, transactionId, userId]);

  const markTouched = (field) => setTouched((t) => ({ ...t, [field]: true }));
  const shouldShowError = (field) => !!errors[field] && (touched[field] || submitAttempted);

  // Cooldown ticker
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  // Auto-send OTP on mount (legacy: /OTP/generateOtp)
  useEffect(() => {
    if (!transactionId || !userId) return;
    handleResend({ force: true }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactionId, userId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitAttempted(true);

    const eNow = computeErrors(otp, transactionId, userId);
    setErrors(eNow);
    const validNow = Object.keys(eNow).length === 0;
    setIsFormValid(validNow);
    if (!validNow) return;

    try {
      setIsVerifying(true);
      setMsg(null);

      // Legacy verify
      const res = await apiFetch(`/OTP/verifyOtp`, {
        method: "POST",
        body: JSON.stringify({ tnxId: transactionId, emailOtp: String(otp).trim() }),
      });

      const text = await res.text().catch(() => "");

      if (res.status === 200) {
        navigate(`/payment/processing/${transactionId}`, { replace: true, state: { transactionId } });
      } else if (res.status === 417) {
        setMsg(text || "OTP incorrect.");
      } else if (res.status === 404) {
        setMsg(text || "Transaction ID not found.");
      } else if (res.status === 410) {
        setMsg("OTP expired. Please resend a new OTP.");
      } else if (res.status === 409) {
        setMsg("Request no longer valid. Please start again.");
      } else if (res.status === 401 || res.status === 403) {
        window.location.replace("/login");
      } else {
        setMsg(text || `Unexpected response (${res.status}).`);
      }
    } catch (err) {
      setMsg("An error occurred while verifying OTP.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async ({ force = false } = {}) => {
    if ((cooldown > 0 && !force) || !transactionId || !userId) return;

    try {
      setIsResending(true);
      setMsg(null);

      // Legacy generate
      const res = await apiFetch(`/OTP/generateOtp`, {
        method: "POST",
        body: JSON.stringify({ tnxId: transactionId, senderId: userId }),
      });

      const txt = await res.text().catch(() => "");
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) window.location.replace("/login");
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

  return (
    <div className="rtgs-hero">
      <div className="rtgs-container">
        <div className="rtgs-header">
          <h2>Verify OTP</h2>
        </div>

        <form className="rtgs-form" onSubmit={handleSubmit}>
          {(transactionId || email || mobile) && (
            <span className="balance">
              {(email || mobile) && (
                <span className="balance-amt" style={{ fontSize: 14, marginRight: 12 }}>
                  An OTP has been sent to: {email ? maskEmail(email) : ""}
                  {email && mobile ? " & " : ""}
                  {mobile ? maskPhone(mobile) : ""}
                </span>
              )}
            </span>
          )}

          <input
            type="text"
            name="otp"
            className="form-field"
            placeholder="Enter 6-digit OTP"
            inputMode="numeric"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            onBlur={() => markTouched("otp")}
            disabled={!transactionId || isVerifying}
          />

          {msg === "Failed" && (
            <div className="message" style={{ color: "#333", marginTop: 10 }}>
              Invalid OTP
            </div>
          )}
          {shouldShowError("otp") && <p className="error">{errors.otp}</p>}

          <div style={{ margin: "8px 0 16px" }}>
            <button
              type="button"
              className="submit-btn"
              onClick={() => handleResend()}
              disabled={cooldown > 0 || isResending || !transactionId || !userId}
              style={{ width: "auto", marginRight: 8 }}
            >
              {cooldown > 0 ? `Resend OTP in ${cooldown}s` : "Resend OTP"}
            </button>
          </div>

          <button
            type="submit"
            disabled={!isFormValid || isVerifying}
            className={`submit-btn ${isFormValid && !isVerifying ? "active" : "disabled"}`}
          >
            {isVerifying ? "Verifying..." : "Verify OTP"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ===== helpers =====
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
