// src/components/PaymentOtpModal.jsx
import React, { useState } from "react";
import "./PaymentModal.css";

export default function PaymentOtpModal({ onSubmit, onCancel }) {
  const [otp, setOtp] = useState("");

  return (
    <div className="modall-overlay">
      <div className="modall">
        <h3>Enter OTP</h3>
        <input
          type="number"
          maxLength={6}
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="------"
          style={{ fontSize: "22px", textAlign: "center", letterSpacing: "6px" }}
        />
        <p style={{ fontSize: "12px", color: "#777" }}>
          OTP has been sent to your registered email
        </p>
        <div className="modal-buttons">
          <button className="btn-save" onClick={() => onSubmit(otp)}>Submit</button>
          <button className="btn-cancel" onClick={onCancel} style={{backgroundColor : "#827783"}}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
