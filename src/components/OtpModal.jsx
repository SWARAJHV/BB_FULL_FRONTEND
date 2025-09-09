import React, { useState } from "react";
import "./Modal.css";

export default function OtpModal({ onSubmit, onCancel }) {
  const [otp, setOtp] = useState("");

  return (
    <div className="modall-overlay">
      <div className="modall">
        <h3>Enter OTP</h3>
        <input
          type="text"
          placeholder="6-digit OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
        />
        <div className="modal-buttons">
          <button className="btn-save" onClick={() => onSubmit(otp)}>
            Verify
          </button>
          <button className="btn-cancel" onClick={onCancel} style={{backgroundColor : "#827783"}}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
