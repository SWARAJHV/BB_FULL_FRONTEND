// src/components/PaymentPinModal.jsx
import React, { useState } from "react";
import "./PaymentModal.css";

export default function PaymentPinModal({ onSubmit, onCancel }) {
  const [pin, setPin] = useState("");

  return (
    <div className="modall-overlay">
      <div className="modall">
        <h3>Enter UPI PIN</h3>
        <input
          type="password"
          maxLength={4}
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          placeholder="****"
          style={{ fontSize: "22px", textAlign: "center", letterSpacing: "8px" }}
        />
        <div className="modal-buttons">
          <button className="btn-save" onClick={() => onSubmit(pin)}>Submit</button>
          <button className="btn-cancel" onClick={onCancel} style={{backgroundColor : "#827783"}}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
