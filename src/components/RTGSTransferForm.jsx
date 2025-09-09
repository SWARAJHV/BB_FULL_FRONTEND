// // src/components/RTGSTransferForm.jsx
// import React, { useMemo, useState, useEffect } from "react";
// import "../css/rtgs.css";
// import { useNavigate, useLocation } from "react-router-dom";
// import { apiFetch } from "../api/fetcher";
// import { useAuth } from "../auth/AuthContext";
// import SideNav  from "./SideNav";
// const ACCOUNTS_PATH = "/me/accounts";                 // GET → sender accounts
// const BEN_LIST_PATH = "/me/all/beneficiaries";            // GET → beneficiaries (with addedAt)
// const RTGS_START_PATH = "/pay2/type=rtgs";   // POST → { transactionId }

// export default function RTGSTransferForm() {
//   const navigator = useNavigate();
//   const location = useLocation();
//   const { status } = useAuth(); // ✅ session gate

//   const [msg, setMsg] = useState(null);
//   const [accountList, setAccountList] = useState([]);

//   // Beneficiaries from backend (session-scoped)
//   const [beneficiaries, setBeneficiaries] = useState([]);
//   const [beneficiariesLoading, setBeneficiariesLoading] = useState(false);

//   // 24h cool-off tracking
//   const [beneficiaryIdx, setBeneficiaryIdx] = useState(""); // index of selected option
//   const [cooloffMsLeft, setCooloffMsLeft] = useState(0);

//   // Form state
//   const [formData, setFormData] = useState({
//     senderAccountId: "",
//     accountNumber: "",
//     ifscCode: "",
//     beneficiaryName: "",
//     amount: "",
//     note: ""
//   });

//   const [errors, setErrors] = useState({});
//   const [touched, setTouched] = useState({});
//   const [submitAttempted, setSubmitAttempted] = useState(false);
//   const [isFormValid, setIsFormValid] = useState(false);

//   // Load accounts after session is ready
//   useEffect(() => {
//     if (status === "no") { window.location.replace("/login"); return; }
//     if (status !== "ok") return;

//     (async () => {
//       try {
//         const res = await apiFetch(ACCOUNTS_PATH);
//         if (!res.ok) throw new Error(await res.text());
//         const data = await res.json();
//         setAccountList(Array.isArray(data) ? data : []);
//       } catch (err) {
//         setMsg("An error occurred while loading user accounts");
//       }
//     })();
//   }, [status]);

//   // Load beneficiaries (session-scoped)
//   useEffect(() => {
//     if (status !== "ok") return;
//     setBeneficiariesLoading(true);
//     (async () => {
//       try {
//         const res = await apiFetch(BEN_LIST_PATH);
//         if (!res.ok) throw new Error(await res.text());
//         const raw = await res.json();

//         // Normalize backend DTO -> frontend shape
//         const normalized = (Array.isArray(raw) ? raw : []).map((b, i) => ({
//           id: b.beneficiaryId ?? b.id ?? String(i),
//           beneficiaryName: b.beneficiaryName || "",
//           accountNumber: String(b.beneficiaryAccountNumber ?? b.accountNumber ?? ""),
//           ifscCode: String(b.ifsc ?? b.ifscCode ?? "").toUpperCase(),
//           bankName: b.bankName || "",
//           addedAt: b.addedAt ?? b.createdAt ?? null, // ISO recommended
//         }));

//         setBeneficiaries(normalized);
//       } catch (err) {
//         setMsg("Failed to load beneficiaries.");
//       } finally {
//         setBeneficiariesLoading(false);
//       }
//     })();
//   }, [status]);

//   // Compute & tick down cool-off every second
//   useEffect(() => {
//     if (cooloffMsLeft <= 0) return;
//     const timer = setInterval(() => {
//       setCooloffMsLeft((prev) => (prev <= 1000 ? 0 : prev - 1000));
//     }, 1000);
//     return () => clearInterval(timer);
//   }, [cooloffMsLeft]);

//   // Handle beneficiary select -> auto-fill + cool-off check
//   const handleBeneficiaryChange = (idxStr) => {
//     setBeneficiaryIdx(idxStr);
//     const idx = Number(idxStr);
//     const ben = beneficiaries[idx];

//     setFormData((fd) => ({
//       ...fd,
//       accountNumber: ben?.accountNumber || "",
//       ifscCode: (ben?.ifscCode || "").toUpperCase(),
//       beneficiaryName: ben?.beneficiaryName || ""
//     }));

//     // Cool-off: 24 hours from addedAt
//     if (ben?.addedAt) {
//       const addedAtMs = Date.parse(ben.addedAt);
//       if (!isNaN(addedAtMs)) {
//         const eligibleAt = addedAtMs + 24 * 60 * 60 * 1000;
//         const msLeft = Math.max(eligibleAt - Date.now(), 0);
//         setCooloffMsLeft(msLeft);
//       } else {
//         setCooloffMsLeft(0);
//       }
//     } else {
//       setCooloffMsLeft(0);
//     }

//     setTouched((t) => ({
//       ...t,
//       accountNumber: false,
//       ifscCode: false,
//       beneficiaryName: false
//     }));
//   };

//   const markTouched = (field) => setTouched((t) => ({ ...t, [field]: true }));
//   const shouldShowError = (field) =>
//     !!errors[field] && (touched[field] || submitAttempted);

//   const validate = () => {
//     const e = {};
//     if (!beneficiaryIdx) e.beneficiaryIdx = "Please select a beneficiary.";
//     if (!formData.senderAccountId) e.senderAccountId = "Please select a sender account.";
//     if (!formData.amount || isNaN(formData.amount) || parseFloat(formData.amount) <= 0) {
//       e.amount = "Enter a valid amount greater than 0.";
//     }
//     if (!formData.accountNumber) e.accountNumber = "Account number is required.";
//     if (!formData.ifscCode) e.ifscCode = "IFSC Code is required.";
//     if (!formData.beneficiaryName?.trim()) e.beneficiaryName = "Beneficiary name is required.";

//     setErrors(e);
//     setIsFormValid(Object.keys(e).length === 0);
//   };

//   useEffect(() => {
//     validate();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [
//     beneficiaryIdx,
//     formData.senderAccountId,
//     formData.amount,
//     formData.accountNumber,
//     formData.ifscCode,
//     formData.beneficiaryName
//   ]);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setSubmitAttempted(true);
//     setMsg(null);
//     validate();
//     if (!isFormValid || cooloffMsLeft > 0) return; // block during cool-off

//     try {
//       const payload = {
//         senderAccountId: formData.senderAccountId,
//         accountNumber: formData.accountNumber,
//         ifscCode: formData.ifscCode?.toUpperCase() || "",
//         beneficiaryName: formData.beneficiaryName,
//         amount: parseFloat(formData.amount),
//         note: formData.note?.trim() || ""
//       };

//       // ✅ session-scoped RTGS start
//       const res = await apiFetch(RTGS_START_PATH, {
//         method: "POST",
//         body: JSON.stringify(payload),
//       });

//       if (res.ok) {
//         const data = await res.json();
//         const transactionId = data?.transactionId;
//         if (transactionId) {
//           // OTP route; FE OTP component uses session-scoped /me/otp/*
//           navigator(`/payment/OAUTH/${transactionId}`, { state: { transactionId } });
//         } else {
//           setMsg("Transaction ID missing in server response.");
//         }
//       } else {
//         let serverMsg = "";
//         try {
//           const j = await res.json();
//           serverMsg = j?.message || j?.error || "";
//         } catch {
//           serverMsg = await res.text();
//         }
//         if (!serverMsg) serverMsg = `Server error (HTTP ${res.status}).`;
//         setMsg(serverMsg);
//       }
//     } catch (error) {
//       setMsg("An error occurred while submitting.");
//     }
//   };

//   const formatTimeLeft = (ms) => {
//     const totalSec = Math.ceil(ms / 1000);
//     const h = Math.floor(totalSec / 3600);
//     const m = Math.floor((totalSec % 3600) / 60);
//     const s = totalSec % 60;
//     const hh = h > 0 ? `${h}h ` : "";
//     const mm = `${m}m `;
//     const ss = `${s}s`;
//     return `${hh}${mm}${ss}`.trim();
//   };

//   const proceedDisabled = !isFormValid || cooloffMsLeft > 0;

//   // Auth gates
//   if (status === "checking") {
//     return (
//       <div className="rtgs-hero"><div className="rtgs-container"><div>Checking session…</div></div></div>
//     );
//   }
//   if (status === "no") return null; // redirected earlier

//   return (
//     <div className="sn-shell">
//           <SideNav />
//     <div className="rtgs-hero">
//       <div className="rtgs-container">
//         <div className="rtgs-header">
//           <h2>RTGS Transfer</h2>
//         </div>

//         <form className="rtgs-form" onSubmit={handleSubmit}>
//           {/* Beneficiary dropdown */}
//           <div className="form-group">
//             <select
//               className="form-field"
//               name="beneficiaryIdx"
//               value={beneficiaryIdx}
//               onChange={(e) => {
//                 handleBeneficiaryChange(e.target.value);
//                 markTouched("beneficiaryIdx");
//               }}
//               onBlur={() => markTouched("beneficiaryIdx")}
//               required
//               disabled={beneficiariesLoading}
//             >
//               <option value="">
//                 {beneficiariesLoading ? "Loading beneficiaries..." : "Select Beneficiary"}
//               </option>
//               {beneficiaries.map((b, i) => {
//                 const masked = b.accountNumber
//                   ? "XXXX-XXXX-" + String(b.accountNumber).slice(-4)
//                   : "";
//                 return (
//                   <option key={`${b.id || b.accountNumber}-${i}`} value={i}>
//                     {b.beneficiaryName} • {masked} {b.bankName ? `• ${b.bankName}` : ""}
//                   </option>
//                 );
//               })}
//             </select>
//             {shouldShowError("beneficiaryIdx") && (
//               <p className="error">{errors.beneficiaryIdx}</p>
//             )}
//           </div>

//           {/* Cool-off info */}
//           {cooloffMsLeft > 0 && (
//             <div className="error">
//               ⚠️ You can transfer to this beneficiary in{" "}
//               <strong>{formatTimeLeft(cooloffMsLeft)}</strong>.
//             </div>
//           )}

//           {/* Auto-filled (read-only) */}
//           <input
//             type="text"
//             className="form-field"
//             placeholder="Account Number"
//             value={formData.accountNumber}
//             disabled
//             readOnly
//           />
//           {shouldShowError("accountNumber") && (
//             <p className="error">{errors.accountNumber}</p>
//           )}

//           <input
//             type="text"
//             className="form-field"
//             placeholder="IFSC Code"
//             value={formData.ifscCode}
//             disabled
//             readOnly
//           />
//           {shouldShowError("ifscCode") && <p className="error">{errors.ifscCode}</p>}

//           <input
//             type="text"
//             className="form-field"
//             placeholder="Beneficiary Name"
//             value={formData.beneficiaryName}
//             disabled
//             readOnly
//           />
//           {shouldShowError("beneficiaryName") && (
//             <p className="error">{errors.beneficiaryName}</p>
//           )}

//           {/* Sender account (from backend) */}
//           <div className="form-group">
//             <select
//               className="form-field"
//               name="senderAccountId"
//               value={formData.senderAccountId}
//               onChange={(e) => {
//                 setFormData((fd) => ({ ...fd, senderAccountId: e.target.value }));
//                 markTouched("senderAccountId");
//               }}
//               onBlur={() => markTouched("senderAccountId")}
//               required
//             >
//               <option value="">Select Account</option>
//               {accountList.map((item) => {
//                 const acc = String(item.accountNumber ?? item.id ?? "");
//                 const maskedAcc = acc ? "XXXX-XXXX-" + acc.slice(-4) : "";
//                 return (
//                   <option key={acc} value={acc}>
//                     {maskedAcc} {item.bankName ? `- ${item.bankName}` : ""}
//                   </option>
//                 );
//               })}
//             </select>
//             {shouldShowError("senderAccountId") && (
//               <p className="error">{errors.senderAccountId}</p>
//             )}
//           </div>

//           {/* Amount */}
//           <div className="amount-label">Amount</div>
//           <div className="amount-input">
//             <span>Rs</span>
//             <input
//               type="number"
//               name="amount"
//               placeholder="0"
//               min="0.01"
//               step="0.01"
//               value={formData.amount}
//               onChange={(e) => {
//                 setFormData((fd) => ({ ...fd, amount: e.target.value }));
//                 markTouched("amount");
//               }}
//               onBlur={() => markTouched("amount")}
//             />
//           </div>
//           {shouldShowError("amount") && <p className="error">{errors.amount}</p>}

//           {/* Note */}
//           <input
//             type="text"
//             name="note"
//             placeholder="Note (Optional)"
//             className="note-input"
//             value={formData.note}
//             onChange={(e) => setFormData((fd) => ({ ...fd, note: e.target.value }))}
//           />

//           <div className="btn-stack">
//             <button
//               type="submit"
//               disabled={proceedDisabled}
//               className={`submit-btn ${!proceedDisabled ? "active" : "disabled"}`}
//             >
//               Proceed to Transfer
//             </button>

//             <button
//               type="button"
//               className="submit-btn"
//               onClick={() => navigator(-1)}
//             >
//               ← Back
//             </button>
//           </div>

//           {/* Server error under button */}
//           {msg && <p className="global-error">{msg}</p>}
//         </form>
//       </div>
//     </div>
//     </div>
//   );
// }
// src/components/RTGSTransferForm.jsx
import React, { useMemo, useState, useEffect } from "react";
import "../css/rtgs.css";
import { useNavigate, useLocation } from "react-router-dom";
import { apiFetch } from "../api/fetcher";
import { useAuth } from "../auth/AuthContext";
import SideNav from "./SideNav";

const ACCOUNTS_PATH = "/me/accounts";                 // GET → sender accounts
const BEN_LIST_PATH = "/me/all/beneficiaries";        // GET → beneficiaries (with addedAt)
const RTGS_START_PATH = "/pay2/type=rtgs";            // POST → { transactionId }

const MS_30M = 30 * 60 * 1000;
const MS_24H = 24 * 60 * 60 * 1000;

export default function RTGSTransferForm() {
  const navigator = useNavigate();
  const location = useLocation();
  const { status } = useAuth(); // ✅ session gate

  const [msg, setMsg] = useState(null);
  const [accountList, setAccountList] = useState([]);

  // Beneficiaries from backend (session-scoped)
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [beneficiariesLoading, setBeneficiariesLoading] = useState(false);

  // Selection & timing
  const [beneficiaryIdx, setBeneficiaryIdx] = useState(""); // index of selected option
  const [nextTierMsLeft, setNextTierMsLeft] = useState(0);  // countdown to next window

  // Transfer rules derived from addedAt timestamp
  const [rules, setRules] = useState({
    blocked: false,              // true during first 30 minutes
    minAmount: null,             // number | null
    maxAmount: null,             // number | null
    exactAmount: null,           // number | null (when both min/max must be same)
    windowLabel: "",             // text for UI
  });

  // Form state
  const [formData, setFormData] = useState({
    senderAccountId: "",
    accountNumber: "",
    ifscCode: "",
    beneficiaryName: "",
    amount: "",
    note: ""
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);

  // Load accounts after session is ready
  useEffect(() => {
    if (status === "no") { window.location.replace("/login"); return; }
    if (status !== "ok") return;

    (async () => {
      try {
        const res = await apiFetch(ACCOUNTS_PATH);
        if (!res.ok) throw new Error(await res.text());
        const data = await res.json();
        setAccountList(Array.isArray(data) ? data : []);
      } catch (err) {
        setMsg("An error occurred while loading user accounts");
      }
    })();
  }, [status]);

  // Load beneficiaries (session-scoped)
  useEffect(() => {
    if (status !== "ok") return;
    setBeneficiariesLoading(true);
    (async () => {
      try {
        const res = await apiFetch(BEN_LIST_PATH);
        if (!res.ok) throw new Error(await res.text());
        const raw = await res.json();

        // Normalize backend DTO -> frontend shape
        const normalized = (Array.isArray(raw) ? raw : []).map((b, i) => ({
          id: b.beneficiaryId ?? b.id ?? String(i),
          beneficiaryName: b.beneficiaryName || "",
          accountNumber: String(b.beneficiaryAccountNumber ?? b.accountNumber ?? ""),
          ifscCode: String(b.ifsc ?? b.ifscCode ?? "").toUpperCase(),
          bankName: b.bankName || "",
          addedAt: b.addedAt ?? b.createdAt ?? null, // ISO recommended
        }));

        setBeneficiaries(normalized);
      } catch (err) {
        setMsg("Failed to load beneficiaries.");
      } finally {
        setBeneficiariesLoading(false);
      }
    })();
  }, [status]);

  // Tick down every second for next tier change (e.g., 30m → 24h)
  useEffect(() => {
    if (nextTierMsLeft <= 0) return;
    const timer = setInterval(() => {
      setNextTierMsLeft((prev) => (prev <= 1000 ? 0 : prev - 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [nextTierMsLeft]);

  // Compute rules from addedAt
  const computeRulesFromAddedAt = (addedAtIso) => {
    if (!addedAtIso) {
      // safest: block if we don't know when it was added
      return {
        rules: { blocked: true, minAmount: null, maxAmount: null, exactAmount: null, windowLabel: "Unknown added time" },
        nextMs: 0,
      };
    }
    const addedAtMs = Date.parse(addedAtIso);
    if (isNaN(addedAtMs)) {
      return {
        rules: { blocked: true, minAmount: null, maxAmount: null, exactAmount: null, windowLabel: "Invalid added time" },
        nextMs: 0,
      };
    }

    const now = Date.now();
    const since = Math.max(now - addedAtMs, 0);

    // Tier logic:
    // < 30m     → blocked
    // 30m–24h   → max ₹100000
    // ≥ 24h     → min ₹200000 (no upper cap)
    if (since < MS_30M) {
      return {
        rules: {
          blocked: true,
          minAmount: null,
          maxAmount: null,
          exactAmount: null,
          windowLabel: "First 30 minutes",
        },
        nextMs: MS_30M - since,
      };
    } else if (since < MS_24H) {
      return {
        rules: {
          blocked: false,
          minAmount: null,
          maxAmount: 100000,
          exactAmount: null,
          windowLabel: "30 minutes–24 hours",
        },
        nextMs: MS_24H - since,
      };
    } else {
      return {
        rules: {
          blocked: false,
          minAmount: 200000,
          maxAmount: null,
          exactAmount: null,
          windowLabel: "After 24 hours",
        },
        nextMs: 0,
      };
    }
  };

  // Handle beneficiary select -> auto-fill + rules check
  const handleBeneficiaryChange = (idxStr) => {
    setBeneficiaryIdx(idxStr);
    const idx = Number(idxStr);
    const ben = beneficiaries[idx];

    setFormData((fd) => ({
      ...fd,
      accountNumber: ben?.accountNumber || "",
      ifscCode: (ben?.ifscCode || "").toUpperCase(),
      beneficiaryName: ben?.beneficiaryName || ""
    }));

    // Calculate rules & countdown
    const { rules: newRules, nextMs } = computeRulesFromAddedAt(ben?.addedAt ?? null);
    setRules(newRules);
    setNextTierMsLeft(nextMs);

    setTouched((t) => ({
      ...t,
      accountNumber: false,
      ifscCode: false,
      beneficiaryName: false
    }));
  };

  const markTouched = (field) => setTouched((t) => ({ ...t, [field]: true }));
  const shouldShowError = (field) =>
    !!errors[field] && (touched[field] || submitAttempted);

  const formatTimeLeft = (ms) => {
    const totalSec = Math.ceil(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const hh = h > 0 ? `${h}h ` : "";
    const mm = `${m}m `;
    const ss = `${s}s`;
    return `${hh}${mm}${ss}`.trim();
  };

  const validate = () => {
    const e = {};
    if (!beneficiaryIdx) e.beneficiaryIdx = "Please select a beneficiary.";
    if (!formData.senderAccountId) e.senderAccountId = "Please select a sender account.";

    // Amount presence & numeric
    const amt = parseFloat(formData.amount);
    if (isNaN(amt)) {
      e.amount = "Enter a valid amount.";
    } else {
      // Windowed business rules
      if (rules.blocked) {
        e.amount = "Transfers are blocked for the first 30 minutes after adding a beneficiary.";
      } else {
        if (rules.exactAmount != null && amt !== rules.exactAmount) {
          e.amount = `Amount must be exactly Rs ${rules.exactAmount.toLocaleString("en-IN")}.`;
        }
        if (rules.minAmount != null && amt < rules.minAmount) {
          e.amount = `Minimum allowed is Rs ${rules.minAmount.toLocaleString("en-IN")}.`;
        }
        if (rules.maxAmount != null && amt > rules.maxAmount) {
          e.amount = `Maximum allowed is Rs ${rules.maxAmount.toLocaleString("en-IN")} until 24 hours have passed.`;
        }
        if (amt <= 0) {
          e.amount = "Enter a valid amount greater than 0.";
        }
      }
    }

    if (!formData.accountNumber) e.accountNumber = "Account number is required.";
    if (!formData.ifscCode) e.ifscCode = "IFSC Code is required.";
    if (!formData.beneficiaryName?.trim()) e.beneficiaryName = "Beneficiary name is required.";

    setErrors(e);
    setIsFormValid(Object.keys(e).length === 0);
  };

  useEffect(() => {
    validate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    beneficiaryIdx,
    formData.senderAccountId,
    formData.amount,
    formData.accountNumber,
    formData.ifscCode,
    formData.beneficiaryName,
    rules, // revalidate when tier changes
  ]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitAttempted(true);
    setMsg(null);
    validate();
    if (!isFormValid || rules.blocked) return; // block during first 30 mins

    try {
      const payload = {
        senderAccountId: formData.senderAccountId,
        accountNumber: formData.accountNumber,
        ifscCode: formData.ifscCode?.toUpperCase() || "",
        beneficiaryName: formData.beneficiaryName,
        amount: parseFloat(formData.amount),
        note: formData.note?.trim() || ""
      };

      // ✅ session-scoped RTGS start
      const res = await apiFetch(RTGS_START_PATH, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        const transactionId = data?.transactionId;
        if (transactionId) {
          // OTP route; FE OTP component uses session-scoped /me/otp/*
          navigator(`/payment/OAUTH/${transactionId}`, { state: { transactionId } });
        } else {
          setMsg("Transaction ID missing in server response.");
        }
      } else {
        let serverMsg = "";
        try {
          const j = await res.json();
          serverMsg = j?.message || j?.error || "";
        } catch {
          serverMsg = await res.text();
        }
        if (!serverMsg) serverMsg = `Server error (HTTP ${res.status}).`;
        setMsg(serverMsg);
      }
    } catch (error) {
      setMsg("An error occurred while submitting.");
    }
  };

  const amountMinAttr =
    rules.exactAmount != null ? rules.exactAmount : (rules.minAmount ?? 0.01);
  const amountMaxAttr =
    rules.exactAmount != null ? rules.exactAmount : (rules.maxAmount ?? undefined);

  const proceedDisabled = !isFormValid || rules.blocked;

  // Auth gates
  if (status === "checking") {
    return (
      <div className="rtgs-hero"><div className="rtgs-container"><div>Checking session…</div></div></div>
    );
  }
  if (status === "no") return null; // redirected earlier

  return (
    <div className="sn-shell">
      <SideNav />
      <div className="rtgs-hero">
        <div className="rtgs-container">
          <div className="rtgs-header">
            <h2>RTGS Transfer</h2>
          </div>

          <form className="rtgs-form" onSubmit={handleSubmit}>
            {/* Beneficiary dropdown */}
            <div className="form-group">
              <select
                className="form-field"
                name="beneficiaryIdx"
                value={beneficiaryIdx}
                onChange={(e) => {
                  handleBeneficiaryChange(e.target.value);
                  markTouched("beneficiaryIdx");
                }}
                onBlur={() => markTouched("beneficiaryIdx")}
                required
                disabled={beneficiariesLoading}
              >
                <option value="">
                  {beneficiariesLoading ? "Loading beneficiaries..." : "Select Beneficiary"}
                </option>
                {beneficiaries.map((b, i) => {
                  const masked = b.accountNumber
                    ? "XXXX-XXXX-" + String(b.accountNumber).slice(-4)
                    : "";
                  return (
                    <option key={`${b.id || b.accountNumber}-${i}`} value={i}>
                      {b.beneficiaryName} • {masked} {b.bankName ? `• ${b.bankName}` : ""}
                    </option>
                  );
                })}
              </select>
              {shouldShowError("beneficiaryIdx") && (
                <p className="error">{errors.beneficiaryIdx}</p>
              )}
            </div>

            {/* Tier info / countdown */}
            {beneficiaryIdx !== "" && (
              <>
                {rules.blocked ? (
                  <div className="error">
                    ⚠️ Transfers to this beneficiary are blocked for the first 30 minutes after addition.
                    {nextTierMsLeft > 0 && (
                      <> You can try again in <strong>{formatTimeLeft(nextTierMsLeft)}</strong>.</>
                    )}
                  </div>
                ) : (
                  <div className="info">
                    {rules.exactAmount != null ? (
                      <>Allowed amount <strong>must be exactly Rs {rules.exactAmount.toLocaleString("en-IN")}</strong>.</>
                    ) : rules.maxAmount != null ? (
                      <>
                        Until 24 hours from addition, the maximum allowed is{" "}
                        <strong>Rs {rules.maxAmount.toLocaleString("en-IN")}</strong>.
                        {nextTierMsLeft > 0 && (
                          <> Next window in <strong>{formatTimeLeft(nextTierMsLeft)}</strong>.</>
                        )}
                      </>
                    ) : rules.minAmount != null ? (
                      <>After 24 hours, the <strong>minimum allowed is Rs {rules.minAmount.toLocaleString("en-IN")}</strong>.</>
                    ) : null}
                  </div>
                )}
              </>
            )}

            {/* Auto-filled (read-only) */}
            <input
              type="text"
              className="form-field"
              placeholder="Account Number"
              value={formData.accountNumber}
              disabled
              readOnly
            />
            {shouldShowError("accountNumber") && (
              <p className="error">{errors.accountNumber}</p>
            )}

            <input
              type="text"
              className="form-field"
              placeholder="IFSC Code"
              value={formData.ifscCode}
              disabled
              readOnly
            />
            {shouldShowError("ifscCode") && <p className="error">{errors.ifscCode}</p>}

            <input
              type="text"
              className="form-field"
              placeholder="Beneficiary Name"
              value={formData.beneficiaryName}
              disabled
              readOnly
            />
            {shouldShowError("beneficiaryName") && (
              <p className="error">{errors.beneficiaryName}</p>
            )}

            {/* Sender account (from backend) */}
            <div className="form-group">
              <select
                className="form-field"
                name="senderAccountId"
                value={formData.senderAccountId}
                onChange={(e) => {
                  setFormData((fd) => ({ ...fd, senderAccountId: e.target.value }));
                  markTouched("senderAccountId");
                }}
                onBlur={() => markTouched("senderAccountId")}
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
              {shouldShowError("senderAccountId") && (
                <p className="error">{errors.senderAccountId}</p>
              )}
            </div>

            {/* Amount */}
            <div className="amount-label">Amount</div>
            <div className="amount-input">
              <span>Rs</span>
              <input
                type="number"
                name="amount"
                placeholder="0"
                min={amountMinAttr}
                {...(amountMaxAttr != null ? { max: amountMaxAttr } : {})}
                step="0.01"
                value={formData.amount}
                onChange={(e) => {
                  setFormData((fd) => ({ ...fd, amount: e.target.value }));
                  markTouched("amount");
                }}
                onBlur={() => markTouched("amount")}
                disabled={rules.blocked}
              />
            </div>
            {shouldShowError("amount") && <p className="error">{errors.amount}</p>}

            {/* Note */}
            <input
              type="text"
              name="note"
              placeholder="Note (Optional)"
              className="note-input"
              value={formData.note}
              onChange={(e) => setFormData((fd) => ({ ...fd, note: e.target.value }))}
            />

            <div className="btn-stack">
              <button
                type="submit"
                disabled={proceedDisabled}
                className={`submit-btn ${!proceedDisabled ? "active" : "disabled"}`}
              >
                Proceed to Transfer
              </button>

              <button
                type="button"
                className="submit-btn"
                onClick={() => navigator(-1)}
              >
                ← Back
              </button>
            </div>

            {/* Server error under button */}
            {msg && <p className="global-error">{msg}</p>}
          </form>
        </div>
      </div>
    </div>
  );
}
