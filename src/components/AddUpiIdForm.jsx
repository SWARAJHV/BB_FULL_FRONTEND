// src/components/AddUpiIdForm.jsx
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { fetchAccounts, initiateAddUpiId, confirmAddUpiId } from "../api/api";


export default function AddUpiIdForm({ onClose }) {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({ accountId: "", upiAddress: "", pin: "", confirmPin: "" });
  const [step, setStep] = useState("form");
  const [otp, setOtp] = useState("");

  useEffect(() => {
    fetchAccounts().then(setAccounts).catch(() => setAccounts([]));
  }, []);

  const handleSubmit = async () => {
    if (form.pin !== form.confirmPin) {
      toast.error("PINs do not match");
      return;
    }
    try {
      await initiateAddUpiId(form);
      toast.info("OTP sent to your email");
      setStep("otp");
    } catch (err) {
      toast.error(err?.response?.data?.error || "Error sending OTP");
    }
  };

  const handleOtpVerify = async () => {
    try {
      await confirmAddUpiId({ otp });
      toast.success("UPI ID added successfully");
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.error || "Invalid OTP");
    }
  };

  return (
    <div className="modall-overlay">
      <div className="modall">
        <h3>Add UPI ID</h3>

        {step === "form" && (
          <>
            <select
              value={form.accountId}
              onChange={(e) => setForm({ ...form, accountId: e.target.value })}
            >
              <option value="">-- Select Bank Account --</option>
              {accounts.map((a) => (
                <option key={a.accountId} value={a.accountId}>
                  {a.bankName} • ****{String(a.accountNumber).slice(-4)}
                </option>
              ))}
            </select>
            <input
              placeholder="UPI Address"
              value={form.upiAddress}
              onChange={(e) => setForm({ ...form, upiAddress: e.target.value })}
            />
            <input
              type="password"
              placeholder="Set UPI PIN"
              value={form.pin}
              onChange={(e) => setForm({ ...form, pin: e.target.value })}
            />
            <input
              type="password"
              placeholder="Confirm UPI PIN"
              value={form.confirmPin}
              onChange={(e) => setForm({ ...form, confirmPin: e.target.value })}
            />
            <div className="modal-buttons">
              <button className="btn-save" onClick={handleSubmit}>
                Submit
              </button>
              <button className="btn-cancel" onClick={onClose} style={{backgroundColor : "#827783"}}>
                Cancel
              </button>
            </div>
          </>
        )}

        {step === "otp" && (
          <>
            <input
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            <div className="modal-buttons">
              <button className="btn-save" onClick={handleOtpVerify}>
                Verify OTP
              </button>
              <button className="btn-cancel" onClick={onClose} style={{backgroundColor : "#827783"}}>
                Cancel
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
