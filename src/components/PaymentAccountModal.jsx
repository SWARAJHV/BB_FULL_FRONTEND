// src/components/PaymentAccountModal.jsx
import React, { useEffect, useState } from "react";
import { getUpiIdsForAccount } from "../api/api";
import "./PaymentModal.css";

export default function PaymentAccountModal({ accounts, onConfirm, onCancel }) {
  const [selectedAccount, setSelectedAccount] = useState("");
  const [upiOptions, setUpiOptions] = useState([]);
  const [selectedUpi, setSelectedUpi] = useState("");
  const [loadingUpi, setLoadingUpi] = useState(false);

  // Load UPI IDs when user selects a bank account
  useEffect(() => {
    if (selectedAccount) {
      setLoadingUpi(true);
      getUpiIdsForAccount(selectedAccount)
        .then((list) => {
          const normalized =
            (list || []).map((u) => ({
              label: u.upiAddress,   // ✅ user sees the actual UPI string
              value: u.upiAddress,   // ✅ backend always gets UPI address
            })) ?? [];
          setUpiOptions(normalized);
          setSelectedUpi("");
        })
        .catch(() => {
          setUpiOptions([]);
          setSelectedUpi("");
        })
        .finally(() => setLoadingUpi(false));
    } else {
      setUpiOptions([]);
      setSelectedUpi("");
    }
  }, [selectedAccount]);

  const handleConfirm = () => {
    if (!selectedAccount || !selectedUpi) return;
    // ✅ always send account UUID + UPI address string
    onConfirm(selectedAccount, selectedUpi);
  };

  return (
    <div className="modall-overlay">
      <div className="modall">
        <h3>Select Bank Account & UPI ID</h3>

        {/* Bank Account Dropdown */}
        <label>Bank Account</label>
        <select
          value={selectedAccount}
          onChange={(e) => setSelectedAccount(e.target.value)}
        >
          <option value="">-- Select account --</option>
          {accounts.map((acc) => (
            <option key={acc.accountId} value={acc.accountId}>
              {acc.bankName} • {String(acc.accountNumber).slice(-4)} ({acc.accountType})
            </option>
          ))}
        </select>

        {/* UPI ID Dropdown */}
        {selectedAccount && (
          <>
            <label style={{ marginTop: "10px" }}>UPI ID</label>
            <select
              value={selectedUpi}
              onChange={(e) => setSelectedUpi(e.target.value)}
              disabled={loadingUpi}
            >
              <option value="">
                {loadingUpi
                  ? "Loading UPI IDs..."
                  : upiOptions.length
                  ? "-- Select UPI ID --"
                  : "-- No UPI IDs --"}
              </option>
              {upiOptions.map((opt, i) => (
                <option key={i} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </>
        )}

        {/* Action Buttons */}
        <div className="modal-buttons">
          <button
            className="btn-save"
            disabled={!selectedAccount || !selectedUpi}
            onClick={handleConfirm}
          >
            Confirm
          </button>
          <button className="btn-cancel" onClick={onCancel} style={{backgroundColor : "#827783"}}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
