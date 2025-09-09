// src/components/RTGSTransferForm.jsx
import React, { useEffect, useState } from "react";
import "../css/rtgs.css";
import { useNavigate, useLocation } from "react-router-dom";
import { apiFetch } from "../api/fetcher";
import { useAuth } from "../auth/AuthContext";

const ACCOUNTS_PATH = "/me/accounts";        // GET → sender accounts
const RTGS_START_PATH = "/pay2/type=rtgs";   // POST → { transactionId }

export default function RTGSTransferForm() {
  const navigator = useNavigate();
  const location = useLocation();
  const { status } = useAuth();

  const [msg, setMsg] = useState(null);
  const [accountList, setAccountList] = useState([]);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);

  const [formData, setFormData] = useState({
    senderAccountId: "",
    accountNumber: "",
    ifscCode: "",
    beneficiaryName: "",
    amount: "",
    note: "",       // hidden from user, still sent
    __bankName: "", // display-only
  });

  // ---- Helpers ----
  const getPrefillFromQuery = () => {
    const params = new URLSearchParams(location.search);
    const pick = (k, alt) => params.get(k) || (alt ? params.get(alt) : "") || "";
    return {
      accountNumber: pick("accountNumber", "acc"),
      ifscCode: (pick("ifscCode", "ifsc") || "").toUpperCase(),
      beneficiaryName: pick("beneficiaryName", "name"),
      note: pick("note"),
      amount: pick("amount"),
      bankName: pick("bankName"),
      senderAccountId: pick("senderAccountId", "fromAcc"),
    };
  };

  const hydratePrefill = () => {
    const pf = location?.state?.prefill || getPrefillFromQuery();
    const requiredOk =
      pf.accountNumber && pf.ifscCode && pf.beneficiaryName;

    if (!requiredOk) {
      setMsg(
        "Missing payee details. This page must be opened with accountNumber, IFSC, and beneficiaryName."
      );
      return;
    }

    setFormData((fd) => ({
      ...fd,
      accountNumber: String(pf.accountNumber),
      ifscCode: String(pf.ifscCode).toUpperCase(),
      beneficiaryName: pf.beneficiaryName,
      amount: pf.amount ? String(pf.amount) : fd.amount,
      note: pf.note || fd.note, // hidden but will be submitted
      senderAccountId: pf.senderAccountId || fd.senderAccountId,
      __bankName: pf.bankName || "",
    }));
  };

  const validate = () => {
    const e = {};
    if (!formData.senderAccountId) e.senderAccountId = true;
    if (!formData.amount || isNaN(formData.amount) || parseFloat(formData.amount) <= 0)
      e.amount = true;
    if (!formData.accountNumber) e.accountNumber = true;
    if (!formData.ifscCode) e.ifscCode = true;
    if (!formData.beneficiaryName?.trim()) e.beneficiaryName = true;
    setIsFormValid(Object.keys(e).length === 0);
  };

  // ---- Effects ----
  // 1) Require prefill data on mount / when URL changes
  useEffect(() => {
    hydratePrefill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  // 2) Load sender accounts once auth is ready
  useEffect(() => {
    if (status === "no") {
      window.location.replace("/login");
      return;
    }
    if (status !== "ok") return;

    (async () => {
      try {
        const res = await apiFetch(ACCOUNTS_PATH);
        if (!res.ok) throw new Error(await res.text());
        const data = await res.json();
        setAccountList(Array.isArray(data) ? data : []);
      } catch {
        setMsg("An error occurred while loading user accounts");
      }
    })();
  }, [status]);

  // 3) Validate on key changes
  useEffect(() => {
    validate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    formData.senderAccountId,
    formData.amount,
    formData.accountNumber,
    formData.ifscCode,
    formData.beneficiaryName,
  ]);

  // ---- Submit ----
  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   setSubmitAttempted(true);
  //   setMsg(null);
  //   validate();
  //   if (!isFormValid) return;

  //   try {
  //     const payload = {
  //       senderAccountId: formData.senderAccountId,
  //       accountNumber: formData.accountNumber,
  //       ifscCode: formData.ifscCode?.toUpperCase() || "",
  //       beneficiaryName: formData.beneficiaryName,
  //       amount: parseFloat(formData.amount),
  //       note: formData.note?.trim() || "", // hidden value still sent
  //     };
  //     console.log("Submitting RTGS payload:", payload);

  //     const res = await apiFetch(RTGS_START_PATH, {
  //       method: "POST",
  //       body: JSON.stringify(payload),
  //     });

  //     console.log(res);

  //     if (res.ok) {
  //       const data = await res.json();
  //       const transactionId = data?.transactionId;
  //       if (transactionId) {
  //         navigator(`/payment/OAUTH/${transactionId}`, { state: { transactionId } });
  //       } else {
  //         setMsg("Transaction ID missing in server response.");
  //       }
  //     } else {
  //       let serverMsg = "";
  //       try {
  //         const j = await res.json();
  //         serverMsg = j?.message || j?.error || "";
  //       } catch {
  //         serverMsg = await res.text();
  //       }
  //       if (!serverMsg) serverMsg = `Server error (HTTP ${res.status}).`;
  //       setMsg(serverMsg);
  //     }
  //   } catch {
  //     setMsg("An error occurred while submitting.");
  //   }
  // };
  const handleSubmit = async (e) => {
    console.log("🚀 Submit started");
    e.preventDefault();
    setSubmitAttempted(true);
    setMsg(null);
    
    console.log("📋 Form data:", formData);
    
    validate();
    console.log("✅ Form valid:", isFormValid);
    
    if (!isFormValid) {
      console.log("❌ Form validation failed, stopping");
      return;
    }
  
    try {
      const payload = {
        senderAccountId: formData.senderAccountId,
        accountNumber: formData.accountNumber,
        ifscCode: formData.ifscCode?.toUpperCase() || "",
        beneficiaryName: formData.beneficiaryName,
        amount: parseFloat(formData.amount),
        note: formData.note || "",
      };
      
      console.log("📦 Payload to send:", payload);
      console.log("🌐 API URL:", RTGS_START_PATH);
      
      // Check if apiFetch function exists
      console.log("🔧 apiFetch function:", typeof apiFetch);
      
      const res = await apiFetch(RTGS_START_PATH, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      
      console.log("📡 Response received:", res);
      console.log("📡 Response status:", res.status);
      console.log("📡 Response ok:", res.ok);
  
      if (res.ok) {
        const data = await res.json();
        console.log("✅ Response data:", data);
        const transactionId = data?.transactionId;
        
        if (transactionId) {
          console.log("🔀 Navigating to:", `/payment/OAUTH/${transactionId}`);
          navigator(`/payment/OAUTH/${transactionId}`, { 
            state: { transactionId } 
          });
        } else {
          console.log("❌ No transaction ID in response");
          setMsg("Transaction ID missing in server response.");
        }
      } else {
        console.log("❌ Response not ok");
        let serverMsg = "";
        try {
          const j = await res.json();
          serverMsg = j?.message || j?.error || "";
          console.log("📄 Error response JSON:", j);
        } catch (jsonError) {
          console.log("📄 JSON parse failed:", jsonError);
          serverMsg = await res.text();
          console.log("📄 Error response text:", serverMsg);
        }
        if (!serverMsg) serverMsg = `Server error (HTTP ${res.status}).`;
        setMsg(serverMsg);
      }
    } catch (error) {
      console.error("💥 Catch block error:", error);
      console.error("💥 Error stack:", error.stack);
      setMsg("An error occurred while submitting.");
    }
  };

  const proceedDisabled = !isFormValid;

  // ---- Auth gates ----
  if (status === "checking") {
    return (
      <div className="rtgs-hero">
        <div className="rtgs-container"><div>Checking session…</div></div>
      </div>
    );
  }
  if (status === "no") return null;

  return (
    <div className="rtgs-hero">
      <div className="rtgs-container">
        <div className="rtgs-header">
          <h2>Payment</h2>
        </div>

        <form className="rtgs-form" onSubmit={handleSubmit}>
          {/* Payee summary */}
          <div className="form-group">
            <div className="prefill-summary">
              <strong>Payee</strong>
              <div>{formData.beneficiaryName || "—"}</div>
              <div>
                {formData.accountNumber
                  ? "XXXX-XXXX-" + String(formData.accountNumber).slice(-4)
                  : "—"}
                {formData.__bankName ? ` • ${formData.__bankName}` : ""}
              </div>
              {msg && <p className="global-error" style={{ marginTop: 8 }}>{msg}</p>}
            </div>
          </div>

          {/* Auto-filled (read-only) */}
          <input
            type="text"
            className="form-field"
            placeholder="Account Number"
            value={formData.accountNumber}
            readOnly
            disabled
          />
          <input
            type="text"
            className="form-field"
            placeholder="IFSC Code"
            value={formData.ifscCode}
            readOnly
            disabled
          />
          <input
            type="text"
            className="form-field"
            placeholder="Beneficiary Name"
            value={formData.beneficiaryName}
            readOnly
            disabled
          />

          {/* Sender account (from backend) */}
          <div className="form-group">
            <select
              className="form-field"
              name="senderAccountId"
              value={formData.senderAccountId}
              onChange={(e) =>
                setFormData((fd) => ({ ...fd, senderAccountId: e.target.value }))
              }
              required
            >
              <option value="">Select Account</option>
              {accountList.map((item) => {
                const acc = String(item.accountNumber ?? item.id ?? "");
                const maskedAcc = acc ? "XXXX-XXXX-" + acc.slice(-4) : "";
                return (
                  <option key={acc} value={acc}>
                    {maskedAcc} {item.bankName ? `- ${item.bankName}` : ""}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Amount (prefilled, read-only) */}
          <div className="amount-label">Amount</div>
          <div className="amount-input">
            <span>Rs</span>
            <input
              type="number"
              name="amount"
              placeholder="0"
              min="0.01"
              step="0.01"
              value={formData.amount}
              onChange={(e) =>
                setFormData((fd) => ({ ...fd, amount: e.target.value }))
              }
              readOnly
            />
          </div>

          {/* NOTE: no visible input for 'note' */}

          <div className="btn-stack">
            <button
              type="submit"
              disabled={proceedDisabled}
              className={`submit-btn ${!proceedDisabled ? "active" : "disabled"}`}
            >
              Proceed to Transfer
            </button>
            <button type="button" className="submit-btn" onClick={() => navigator(-1)}>
              ← Back
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
