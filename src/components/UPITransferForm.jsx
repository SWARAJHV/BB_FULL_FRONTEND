// src/components/UPITransferForm.jsx
import React, { useEffect, useState } from "react";
import "../css/upi.css";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { apiFetch } from "../api/fetcher";
import { useAuth } from "../auth/AuthContext";
import SideNav from "./SideNav";
const ACCOUNTS_PATH = "/me/accounts";                 // GET -> session user's accounts
const UPI_START_PATH =`/payment/type=upi/start`;     // POST -> { transactionId }

export default function UPITransferForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { status } = useAuth(); // ✅ session gate

  const [msg, setMsg] = useState(null);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isFormValid, setIsFormValid] = useState(false);
  const [accountList, setAccountList] = useState([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);

  const [formData, setFormData] = useState({
    senderAccountId: "",
    upiId: "",
    confirmUpiId: "",
    beneficiaryName: "",
    amount: "",
    note: ""
  });

  // Prefill from ?to=&name=
  useEffect(() => {
    const to = (searchParams.get("to") || location.state?.toUpi || "").trim();
    const name = (searchParams.get("name") || location.state?.toName || "").trim();
    if (to) {
      setFormData(p => ({ ...p, upiId: to, confirmUpiId: to }));
      setTouched(p => ({ ...p, upiId: true, confirmUpiId: true }));
    }
    if (name) setFormData(p => ({ ...p, beneficiaryName: name }));
  }, [searchParams, location.state]);

  // Load accounts for session user
  useEffect(() => {
    if (status === "no") { window.location.replace("/login"); return; }
    if (status !== "ok") return; // wait for session

    let alive = true;
    (async () => {
      setLoadingAccounts(true);
      try {
        const res = await apiFetch(ACCOUNTS_PATH);
        if (!res.ok) throw new Error(await res.text());
        const data = await res.json();
        if (!alive) return;
        setAccountList(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!alive) return;
        setMsg("An error occurred while loading your accounts");
      } finally {
        if (alive) setLoadingAccounts(false);
      }
    })();
    return () => { alive = false; };
  }, [status]);

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }
  function handleBlur(e) {
    setTouched({ ...touched, [e.target.name]: true });
  }

  // Validation
  useEffect(() => {
    const newErrors = {};
    if (!formData.senderAccountId) newErrors.senderAccountId = "Sender Account is required.";
    if (!formData.upiId) newErrors.upiId = "UPI ID is required.";
    else if (!/^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(formData.upiId)) newErrors.upiId = "Invalid UPI format (e.g., username@bank).";
    if (!formData.confirmUpiId) newErrors.confirmUpiId = "Please confirm UPI ID.";
    else if (formData.confirmUpiId !== formData.upiId) newErrors.confirmUpiId = "UPI IDs do not match.";
    if (!formData.amount) newErrors.amount = "Amount is required.";
    else if (isNaN(formData.amount) || parseFloat(formData.amount) <= 0) newErrors.amount = "Enter a valid amount greater than 0.";
    if (!formData.beneficiaryName || !formData.beneficiaryName.trim()) newErrors.beneficiaryName = "Name is required.";
    setErrors(newErrors);
    setIsFormValid(Object.keys(newErrors).length === 0);
  }, [formData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid) return;

    try {
      const payload = {
        senderAccountId: formData.senderAccountId,
        upiId: formData.upiId.trim().toLowerCase(),
        beneficiaryName: formData.beneficiaryName.trim(),
        amount: String(parseFloat(formData.amount)),
        note: formData.note?.trim() || ""
      };

      const res = await apiFetch(UPI_START_PATH, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        const transactionId = data?.transactionId;
        if (transactionId) {
         navigate(`/payment/upi-pin/${transactionId}`, {
            state: {
              transactionId,
              senderAccountId: formData.senderAccountId,
              toUpi: formData.upiId,
              amount: formData.amount,
              beneficiaryName: formData.beneficiaryName
            },
            replace: true
          });
        } else {
          setMsg("Transaction ID missing in server response.");
        }
      } else if (res.status === 401 || res.status === 403) {
        window.location.replace("/login");
      } else {
        const errorText = await res.text();
        setMsg("Server error: " + (errorText || res.status));
      }
    } catch (error) {
      setMsg("An error occurred while submitting.");
    }
  };

  // Auth gates
  if (status === "checking") {
    return (
      <div className="rtgs-hero">
        <div className="rtgs-container">
          <div className="rtgs-header"><h2>UPI Transfer</h2></div>
          <div style={{ padding: 12 }}>Checking session…</div>
        </div>
      </div>
    );
  }
  if (status === "no") return null;

  return (
    <div className="sn-shell">
          <SideNav />
    <div className="rtgs-hero">
      <div className="rtgs-container">
        <div className="rtgs-header"><h2>UPI Transfer</h2></div>

        <form className="rtgs-form" onSubmit={handleSubmit} noValidate>
          {/* UPI ID */}
          <input
            type="text"
            name="upiId"
            placeholder="UPI ID (e.g., username@bank)"
            className="form-field"
            onChange={handleChange}
            onBlur={handleBlur}
            value={formData.upiId}
          />
          {touched.upiId && errors.upiId && <p className="error">{errors.upiId}</p>}

          {/* Confirm UPI ID */}
          <input
            type="text"
            name="confirmUpiId"
            placeholder="Confirm UPI ID"
            className="form-field"
            onChange={handleChange}
            onBlur={handleBlur}
            value={formData.confirmUpiId}
          />
          {touched.confirmUpiId && errors.confirmUpiId && <p className="error">{errors.confirmUpiId}</p>}

          {/* Beneficiary Name */}
          <input
            type="text"
            name="beneficiaryName"
            placeholder="Name"
            className="form-field"
            onChange={handleChange}
            onBlur={handleBlur}
            value={formData.beneficiaryName}
          />
          {touched.beneficiaryName && errors.beneficiaryName && <p className="error">{errors.beneficiaryName}</p>}

          {/* Amount */}
          <div className="amount-label">Amount</div>
          <div className="amount-input">
            <span>Rs</span>
            <input
              type="number"
              name="amount"
              placeholder="0"
              onChange={handleChange}
              onBlur={handleBlur}
              value={formData.amount}
              min="0.01"
              step="0.01"
            />
          </div>
          {touched.amount && errors.amount && <p className="error">{errors.amount}</p>}

          {/* Sender Account */}
          <div className="form-group" style={{ display: "flex", justifyContent: "center" }}>
            <select
              className="form-field"
              style={{ width: "70%" }}
              name="senderAccountId"
              value={formData.senderAccountId}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              disabled={loadingAccounts}
            >
              <option value="">{loadingAccounts ? "Loading accounts…" : "-- Select Account --"}</option>
              {accountList.map((item) => {
                const acc = String(item.accountNumber ?? item.id ?? "");
                const masked = acc ? acc.slice(0, -4).replace(/\d/g, "X") + acc.slice(-4) : "";
                return (
                  <option key={acc} value={acc}>
                    {masked} {item.bankName ? `- ${item.bankName}` : ""}
                  </option>
                );
              })}
            </select>
          </div>
          {touched.senderAccountId && errors.senderAccountId && <p className="error">{errors.senderAccountId}</p>}

          {/* Note */}
          <input
            type="text"
            name="note"
            placeholder="Note (Optional)"
            className="note-input"
            onChange={handleChange}
            onBlur={handleBlur}
            value={formData.note}
          />

          <div className="btn-stack" style={{ width: "70%", margin: "16px auto 0" }}>
            <button
              type="submit"
              disabled={!isFormValid}
              className={`submit-btn ${isFormValid ? "active" : "disabled"}`}
            >
              Proceed to Transfer
            </button>
            <button
              type="button"
              className="submit-btn"
              onClick={() => navigate("/payment/upi-search")}
            >
              ← Back
            </button>
          
            
          </div>
        </form>

        {msg && <div className="message-box message-error">{msg}</div>}
      </div>
    </div>
    </div>
  );
}
