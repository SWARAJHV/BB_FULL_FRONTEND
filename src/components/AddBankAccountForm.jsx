// src/components/AddBankAccountForm.jsx
import React, { useState } from "react";
import { toast } from "react-toastify";
import { initiateAddBankAccount, confirmAddBankAccount } from "../api/api";



export default function AddBankAccountForm({ onClose }) {
  const [form, setForm] = useState({
    accountNumber: "",
    accountType: "",
    bankName: "",
    ifsc: "",
    name: "",
  });
  const [step, setStep] = useState("form"); // form | otp
  const [otp, setOtp] = useState("");

  const handleSubmit = async () => {
    try {
      await initiateAddBankAccount(form);
      toast.info("OTP sent to your email");
      setStep("otp");
    } catch (err) {
      toast.error(err?.response?.data?.error || "Error sending OTP");
    }
  };

  const handleOtpVerify = async () => {
    try {
      await confirmAddBankAccount({ otp });
      toast.success("Bank account added successfully");
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.error || "Invalid OTP");
    }
  };

  return (
    <div className="modall-overlay">
      <div className="modall">
        <h3>Add Bank Account</h3>

        {step === "form" && (
          <>
            <input
              placeholder="Account Number"
              value={form.accountNumber}
              onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
            />
            <input
              placeholder="Account Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <input
              placeholder="Bank Name"
              value={form.bankName}
              onChange={(e) => setForm({ ...form, bankName: e.target.value })}
            />
            <input
              placeholder="IFSC"
              value={form.ifsc}
              onChange={(e) => setForm({ ...form, ifsc: e.target.value })}
            />
            <input
              placeholder="Account Type (e.g. SAVINGS)"
              value={form.accountType}
              onChange={(e) => setForm({ ...form, accountType: e.target.value })}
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
