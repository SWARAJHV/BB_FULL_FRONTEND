import React, { useState, useEffect } from "react";
import "../css/rtgs.css";
import { useNavigate } from "react-router-dom";

function RTGSTransferForm() {
  const navigator = useNavigate();

  const [msg, setMsg] = useState(null);
  const [accountList, setAccountList] = useState([]);

  // 🔹 Hardcoded beneficiaries for now (swap with API later)
  const beneficiaries = [
    { id: "B001", beneficiaryName: "Anjali Mehra", accountNumber: "6007008001", ifscCode: "CNRB0000567", bankName: "CANARA Bank" },
    { id: "B002", beneficiaryName: "Anita Verma", accountNumber: "987654321098", ifscCode: "ICIC0005678", bankName: "ICICI Bank" },
    { id: "B003", beneficiaryName: "Mayank Mukharjee", accountNumber: "7008009121", ifscCode: "BARB0XYZ123", bankName: "Bank of Baroda" },
    { id: "B004", beneficiaryName: "Pavitra Dubey", accountNumber: "7008009431", ifscCode: "BARB0XYZ123", bankName: "Bank of Baroda" }
  ];

  // Form state with the EXACT keys your backend expects
  const [formData, setFormData] = useState({
    senderAccountId: "",
    accountNumber: "",
    ifscCode: "",
    beneficiaryName: "",
    amount: "",
    note: ""
  });

  const [beneficiaryId, setBeneficiaryId] = useState(""); // only for UI selection
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);


  // Load accounts from backend (unchanged)
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`http://localhost:8081/accounts/all/${userId}`);
        if (!res.ok) throw new Error(await res.text());
        setAccountList(await res.json());
      } catch (err) {
        console.error(err);
        setMsg("An error occurred while loading user accounts");
      }
    })();
  }, []);

  // When beneficiary changes, auto-fill the three fields (still disabled)
  const handleBeneficiaryChange = (val) => {
    setBeneficiaryId(val);
    const ben = beneficiaries.find(b => String(b.id) === String(val));
    setFormData(fd => ({
      ...fd,
      accountNumber: ben?.accountNumber || "",
      ifscCode: (ben?.ifscCode || "").toUpperCase(),
      beneficiaryName: ben?.beneficiaryName || ""
    }));
    setTouched(t => ({
      ...t,
      accountNumber: false,
      ifscCode: false,
      beneficiaryName: false
    }));
  };

  const markTouched = (field) => setTouched(t => ({ ...t, [field]: true }));
  const shouldShowError = (field) => !!errors[field] && (touched[field] || submitAttempted);

  const validate = () => {
    const e = {};
    if (!beneficiaryId) e.beneficiaryId = "Please select a beneficiary.";
    if (!formData.senderAccountId) e.senderAccountId = "Please select a sender account.";
    if (!formData.amount || isNaN(formData.amount) || parseFloat(formData.amount) <= 0) {
      e.amount = "Enter a valid amount greater than 0.";
    }
    // Defensive: ensure these are present before submit (they’re auto-filled)
    if (!formData.accountNumber) e.accountNumber = "Account number is required.";
    if (!formData.ifscCode) e.ifscCode = "IFSC Code is required.";
    if (!formData.beneficiaryName?.trim()) e.beneficiaryName = "Beneficiary name is required.";

    setErrors(e);
    setIsFormValid(Object.keys(e).length === 0);
  };

  useEffect(() => {
    validate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beneficiaryId, formData.senderAccountId, formData.amount, formData.accountNumber, formData.ifscCode, formData.beneficiaryName]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitAttempted(true);
    validate();
    if (!isFormValid) return;

    try {
      const payload = {
        senderAccountId: formData.senderAccountId,
        accountNumber: formData.accountNumber,      // keep for consistency
        cnfaccountNumber: formData.accountNumber,   // ✅ NEFT path uses this field on backend
        ifscCode: formData.ifscCode?.toUpperCase() || "",
        beneficiaryName: formData.beneficiaryName,
        amount: String(parseFloat(formData.amount)), // send as string to match backend parsing
        note: formData.note?.trim() || ""
      };

      // ✅ NEFT endpoint (same form, different URL)
      const res = await fetch("http://localhost:8081/pay2/type=imps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        const transactionId = data?.transactionId;
        if (transactionId) {
          navigator(`/payment/OAUTH/${transactionId}`, { state: { transactionId, userId } });
        } else {
          setMsg("Transaction ID missing in server response.");
        }
      } else {
        const errorText = await res.text();
        setMsg("Server error: " + errorText);
      }
    } catch (error) {
      console.error("Error submitting IMPS transfer:", error);
      setMsg("An error occurred while submitting.");
    }
  };

  return (
    <div className="rtgs-hero">
      <div className="rtgs-container">
        <div className="rtgs-header">
          {/* 🔁 Just a label change */}
          <h2>IMPS Transfer</h2>
        </div>

        <form className="rtgs-form" onSubmit={handleSubmit}>
          {/* Beneficiary dropdown (drives the 3 auto-filled fields) */}
          <div className="form-group">
            <select
              className="form-field"
              name="beneficiaryId"
              value={beneficiaryId}
              onChange={(e) => { handleBeneficiaryChange(e.target.value); markTouched("beneficiaryId"); }}
              onBlur={() => markTouched("beneficiaryId")}
              required
            >
              <option value="">Select Beneficiary</option>
              {beneficiaries.map((b) => {
                const masked = b.accountNumber ? "XXXX-XXXX-" + String(b.accountNumber).slice(-4) : "";
                return (
                  <option key={b.id} value={b.id}>
                    {b.beneficiaryName} • {masked} {b.bankName ? `• ${b.bankName}` : ""}
                  </option>
                );
              })}
            </select>
            {shouldShowError("beneficiaryId") && <p className="error">{errors.beneficiaryId}</p>}
          </div>

          {/* Read-only fields still present in state & payload */}
          <input
            type="text"
            className="form-field"
            placeholder="Account Number"
            value={formData.accountNumber}
            disabled
            readOnly
          />
          {shouldShowError("accountNumber") && <p className="error">{errors.accountNumber}</p>}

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
          {shouldShowError("beneficiaryName") && <p className="error">{errors.beneficiaryName}</p>}

          {/* Sender account (from backend) */}
          <div className="form-group">
            <select
              className="form-field"
              name="senderAccountId"
              value={formData.senderAccountId}
              onChange={(e) => { setFormData(fd => ({ ...fd, senderAccountId: e.target.value })); markTouched("senderAccountId"); }}
              onBlur={() => markTouched("senderAccountId")}
              required
            >
              <option value="">Select Account</option>
              {accountList.map((item) => {
                const maskedAcc = "XXXX-XXXX-" + String(item.accountNumber).slice(-4);
                return (
                  <option key={item.accountNumber} value={item.accountNumber}>
                    {maskedAcc} - {item.bankName}
                  </option>
                );
              })}
            </select>
            {shouldShowError("senderAccountId") && <p className="error">{errors.senderAccountId}</p>}
          </div>

          {/* Amount */}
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
              onChange={(e) => { setFormData(fd => ({ ...fd, amount: e.target.value })); markTouched("amount"); }}
              onBlur={() => markTouched("amount")}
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
            onChange={(e) => setFormData(fd => ({ ...fd, note: e.target.value }))}
          />

          <button
            type="submit"
            disabled={!isFormValid}
            className={`submit-btn ${isFormValid ? "active" : "disabled"}`}
          >
            Proceed to Transfer
          </button>
        </form>

        {msg && <div className="message">{msg}</div>}
      </div>
    </div>
  );
}

export default RTGSTransferForm;
