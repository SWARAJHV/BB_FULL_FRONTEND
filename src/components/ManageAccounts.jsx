// src/components/ManageAccounts.jsx
import React, { useEffect, useState } from "react";
import {
  fetchAccounts,
  getUpiIdsForAccount,
  initiateDeleteUpi,
  confirmDeleteUpi,
  initiateDeleteAccount,
  confirmDeleteAccount,
  resetUpiPin,
} from "../api/api";
import { toast } from "react-toastify";
import "./ManageAccounts.css";
import AddBankAccountForm from "./AddBankAccountForm";
import AddUpiIdForm from "./AddUpiIdForm";

export default function ManageAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showOtpModal, setShowOtpModal] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [otpValue, setOtpValue] = useState("");

  const [showPinModal, setShowPinModal] = useState(false);
  const [pinValues, setPinValues] = useState({ old: "", new1: "", new2: "" });
  const [pendingUpiForPin, setPendingUpiForPin] = useState(null);

  const [showBankModal, setShowBankModal] = useState(false);
  const [showUpiModal, setShowUpiModal] = useState(false);

  // UPI detail modal
  const [selectedUpi, setSelectedUpi] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const accs = await fetchAccounts();
      const withUpis = await Promise.all(
        accs.map(async (acc) => {
          const upis = await getUpiIdsForAccount(acc.accountId);
          return { ...acc, upis };
        })
      );
      setAccounts(withUpis);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load accounts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteUpi = async (upiId) => {
    try {
      const pin = prompt("Enter your UPI PIN to delete this UPI:");
      if (!pin) return;
      await initiateDeleteUpi(upiId, { pin });
      setPendingDelete({ type: "upi", id: upiId });
      setShowOtpModal(true);
    } catch (err) {
      console.error(err);
      toast.error("Failed to initiate UPI delete");
    }
  };

  const handleDeleteAccount = async (accountId) => {
    try {
      await initiateDeleteAccount({ accountId });
      setPendingDelete({ type: "account", id: accountId });
      setShowOtpModal(true);
    } catch (err) {
      console.error(err);
      toast.error("Failed to initiate account delete");
    }
  };

  const confirmDelete = async () => {
    try {
      if (!pendingDelete) return;
      if (pendingDelete.type === "upi") {
        await confirmDeleteUpi(pendingDelete.id, { otp: otpValue });
        toast.success("UPI deleted successfully");
      } else {
        await confirmDeleteAccount({ accountId: pendingDelete.id, otp: otpValue });
        toast.success("Account deleted successfully");
      }
      setShowOtpModal(false);
      setOtpValue("");
      setPendingDelete(null);
      loadData();
    } catch (err) {
      console.error(err);
      toast.error("Invalid OTP or deletion failed");
    }
  };

  const startResetPin = (upiId) => {
    setPendingUpiForPin(upiId);
    setPinValues({ old: "", new1: "", new2: "" });
    setShowPinModal(true);
  };

  const confirmResetPin = async () => {
    try {
      if (!pendingUpiForPin) return;
      const { old, new1, new2 } = pinValues;
      if (!old || !new1 || !new2) {
        toast.error("All fields required");
        return;
      }
      if (new1 !== new2) {
        toast.error("New PINs do not match");
        return;
      }
      await resetUpiPin(pendingUpiForPin, { oldPin: old, newPin: new1, confirmPin: new2 });
      toast.success("PIN reset successfully");
      setShowPinModal(false);
      setPendingUpiForPin(null);
    } catch (err) {
      console.error(err);
      toast.error("Failed to reset PIN");
    }
  };

  return (
    <div className="page-container">
      <div className="header-row">
        <h2>Manage Accounts</h2>
        <div className="action-buttons">
          <button className="tp-btn add-btn" onClick={() => setShowBankModal(true)}>
            + Bank Account
          </button>
          <button className="tp-btn add-btn" onClick={() => setShowUpiModal(true)}>
            + UPI ID
          </button>
        </div>
      </div>

      {loading ? (
        <p>Loading accounts...</p>
      ) : accounts.length === 0 ? (
        <p>No accounts found</p>
      ) : (
        <div className="accounts-grid">
          {accounts.map((acc) => (
            <div key={acc.accountId} className="account-card" style={{textAlign :"left"}}>
              <h3>
                {acc.bankName} ({acc.accountType})
              </h3>
              <p><strong>Account #:</strong> ****{String(acc.accountNumber).slice(-4)}</p>
              <p><strong>IFSC:</strong> {acc.ifsc}</p>
              <p><strong>Balance:</strong> ₹{acc.balance}</p>
              <p><strong>Account Holder:</strong> {acc.accountName}</p>

              <div className="upi-section">
                <h4>UPI IDs</h4>
                {acc.upis.length > 0 ? (
                  <ul>
                    {acc.upis.map((upi) => (
                      <li
                        key={upi.id}
                        className="upi-item"
                        onClick={() => setSelectedUpi(upi)}
                      >
                        {upi.upiAddress}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No UPI IDs linked</p>
                )}
              </div>

              {/* <div className="account-actions">
                <button className="btn-danger" onClick={() => handleDeleteAccount(acc.accountId)}>
                  Delete Account
                </button>
              </div> */}
            </div>
          ))}
        </div>
      )}

      {/* UPI Details Modal */}
      {selectedUpi && (
        <div className="modall-overlay">
          <div className="modall">
            <h3>UPI Details</h3>
            <p><strong>UPI Address:</strong> {selectedUpi.upiAddress}</p>
            <div className="modal-buttons">
              <button className="btn-save" onClick={() => startResetPin(selectedUpi.id)}>
                Reset PIN
              </button>
              {/* <button className="btn-danger" onClick={() => handleDeleteUpi(selectedUpi.id)}>
                Delete
              </button> */}
              <button className="btn-cancel" onClick={() => setSelectedUpi(null)} style={{backgroundColor : "#827783"}}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* OTP Modal */}
      {showOtpModal && (
        <div className="modall-overlay">
          <div className="modall">
            <h3>Enter OTP</h3>
            <input
              type="text"
              value={otpValue}
              onChange={(e) => setOtpValue(e.target.value)}
              placeholder="6-digit OTP"
            />
            <div className="modal-buttons">
              <button className="btn-save" onClick={confirmDelete}>Confirm</button>
              <button className="btn-cancel" onClick={() => { setShowOtpModal(false); setPendingDelete(null); }} style={{backgroundColor : "#827783"}}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Reset PIN Modal */}
      {showPinModal && (
        <div className="modall-overlay">
          <div className="modall">
            <h3>Reset UPI PIN</h3>
            <label>Old PIN</label>
            <input type="password" value={pinValues.old} onChange={(e) => setPinValues({ ...pinValues, old: e.target.value })} maxLength={4} />
            <label>New PIN</label>
            <input type="password" value={pinValues.new1} onChange={(e) => setPinValues({ ...pinValues, new1: e.target.value })} maxLength={4} />
            <label>Confirm New PIN</label>
            <input type="password" value={pinValues.new2} onChange={(e) => setPinValues({ ...pinValues, new2: e.target.value })} maxLength={4} />
            <div className="modal-buttons">
              <button className="btn-save" onClick={confirmResetPin}>Save</button>
              <button className="btn-cancel" onClick={() => { setShowPinModal(false); setPendingUpiForPin(null); }} style={{backgroundColor : "#827783"}}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {showBankModal && <AddBankAccountForm onClose={() => { setShowBankModal(false); loadData(); }} />}
      {showUpiModal && <AddUpiIdForm onClose={() => { setShowUpiModal(false); loadData(); }} />}
    </div>
  );
}
