// src/components/UpiPin.jsx
import React, { useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../api/fetcher";
import { useAuth } from "../auth/AuthContext";

const VERIFY_PATH = "/payment/type=upi/verify-pin";

export default function UpiPinPage() {
  const navigate = useNavigate();
  const { transactionId: txnIdFromUrl } = useParams();
  const location = useLocation();
  const { status } = useAuth();

  const transactionId = useMemo(
    () => txnIdFromUrl || location.state?.transactionId || "",
    [txnIdFromUrl, location.state?.transactionId]
  );

  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const pinValid = /^\d{4,6}$/.test(pin);

  if (status === "checking") {
    return (
      <div className="rtgs-hero"><div className="rtgs-container"><div>Checking session…</div></div></div>
    );
  }
  if (status === "no") {
    window.location.replace("/login");
    return null;
  }

  const onPaste = (e) => {
    const text = (e.clipboardData?.getData("text") || "").replace(/\D/g, "").slice(0, 6);
    if (text) {
      e.preventDefault();
      setPin(text);
      setError("");
    }
  };

  const verifyPin = async (e) => {
    e.preventDefault();
    setError("");

    if (!transactionId) return setError("Missing transaction id. Please start again.");
    if (!pinValid) return setError("Enter a 4–6 digit PIN.");

    try {
      setSubmitting(true);
      const res = await apiFetch(VERIFY_PATH, {
        method: "POST",
        body: JSON.stringify({ transactionId, pin }),
      });

      const text = await res.text().catch(() => "");

      if (res.status === 200) {
        navigate(`/payment/processing/${transactionId}`, { state: { transactionId } });
      } else if (res.status === 417) {
        setError("Incorrect PIN. Try again.");
        setPin("");
      } else if (res.status === 409) {
        setError("Could not finalize UPI. Please start again.");
      } else if (res.status === 401 || res.status === 403) {
        window.location.replace("/login");
      } else {
        setError(text || `Unexpected error (${res.status}).`);
      }
    } catch {
      setError("Network error while verifying PIN.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rtgs-hero">
      <div className="rtgs-container">
        <div className="rtgs-header">
          <h2>Enter UPI PIN</h2>
        </div>

        <form className="rtgs-form" onSubmit={verifyPin}>
          <input
            type="password"
            inputMode="numeric"
            pattern="\d*"
            autoComplete="one-time-code"
            autoFocus
            maxLength={6}
            className="form-field"
            placeholder="4–6 digit PIN"
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, "").slice(0, 6));
              if (error) setError("");
            }}
            onPaste={onPaste}
            disabled={submitting}
          />
          {error && <p className="error">{error}</p>}

          <button
            type="submit"
            className={`submit-btn ${pinValid && !submitting ? "active" : "disabled"}`}
            disabled={!pinValid || submitting}
          >
            {submitting ? "Verifying..." : "Verify PIN"}
          </button>
        </form>
      </div>
    </div>
  );
}
