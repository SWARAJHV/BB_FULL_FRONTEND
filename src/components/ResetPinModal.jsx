import React, { useState } from "react";
import "./Modal.css";

export default function ResetPinModal({ onSubmit, onCancel }) {
  const [oldPin, setOldPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  return (
    <div className="modall-overlay">
      <div className="modall">
        <h3>Reset UPI PIN</h3>
        <input
          type="password"
          placeholder="Enter Old PIN"
          value={oldPin}
          onChange={(e) => setOldPin(e.target.value)}
        />
        <input
          type="password"
          placeholder="Enter New PIN"
          value={newPin}
          onChange={(e) => setNewPin(e.target.value)}
        />
        <input
          type="password"
          placeholder="Confirm New PIN"
          value={confirmPin}
          onChange={(e) => setConfirmPin(e.target.value)}
        />
        <div className="modal-buttons">
          <button
            className="btn-save"
            onClick={() => onSubmit({ oldPin, newPin, confirmPin })}
          >
            Reset
          </button>
          <button className="btn-cancel" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
