// src/components/BillForm.jsx
import React, { useEffect, useState } from "react";
import {
  fetchPaymentsWithAccounts,
  getUpiIdsForAccount,
  verifyUpi,
  verifyOtpForSchedule,
} from "../api/api";
import BillerChooser from "./BillerChooser";
import PaymentPinModal from "./PaymentPinModal";
import PaymentOtpModal from "./PaymentOtpModal";
import { toast } from "react-toastify";
import "./BillForm.css";

export default function BillForm({ onClose, onSave }) {
  const [form, setForm] = useState({
    biller: { mode: "EXISTING", category: "", billerId: null },

    payeeName: "",
    amount: "",
    dueDate: "",
    currency: "INR",
    recurrenceType: "NONE",
    recurrenceInterval: 1,
    reminderDaysBefore: 1,

    autoPay: false,
    paymentMethod: "",
    debitAccountId: "",

    receiverUpiVpa: "",
  });

  const [errors, setErrors] = useState({});
  const [accounts, setAccounts] = useState([]);
  const [upiOptions, setUpiOptions] = useState([]);

  // PIN + OTP modals
  const [showPinModal, setShowPinModal] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [pendingPayload, setPendingPayload] = useState(null);

  useEffect(() => {
    fetchPaymentsWithAccounts()
      .then((data) => setAccounts(data.accounts || []))
      .catch(() => setAccounts([]));
  }, []);

  useEffect(() => {
    setErrors((e) => ({
      ...e,
      biller: undefined,
      payeeName: undefined,
      receiverUpiVpa: undefined,
    }));
    if (form.biller.mode === "CUSTOM") return;
    setForm((f) => ({ ...f, payeeName: "", receiverUpiVpa: "" }));
  }, [form.biller.mode]);

  useEffect(() => {
    if (!form.autoPay) {
      setForm((f) => ({ ...f, debitAccountId: "", paymentMethod: "" }));
      setUpiOptions([]);
    }
  }, [form.autoPay]);

  useEffect(() => {
    const accountId = form.debitAccountId;
    if (!form.autoPay || !accountId) {
      setUpiOptions([]);
      setForm((f) => ({ ...f, paymentMethod: "" }));
      return;
    }
    getUpiIdsForAccount(accountId)
      .then((list) => {
        const normalized =
  (list || []).map((u) => ({
    label: u.upiAddress,     // Always show UPI address
    value: u.upiAddress,     // Always use UPI address as value
  })) ?? [];

        setUpiOptions(normalized);
        setForm((f) =>
          normalized.some((o) => o.value === f.paymentMethod)
            ? f
            : { ...f, paymentMethod: "" }
        );
      })
      .catch(() => {
        setUpiOptions([]);
        setForm((f) => ({ ...f, paymentMethod: "" }));
      });
  }, [form.debitAccountId, form.autoPay]);

  const validate = () => {
    const e = {};
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!form.amount || isNaN(form.amount) || parseFloat(form.amount) <= 0)
      e.amount = "Amount must be a positive number";

    if (!form.dueDate) e.dueDate = "Due date is required";
    else if (new Date(form.dueDate) < today)
      e.dueDate = "Due date cannot be in the past";

    if (form.biller.mode === "EXISTING") {
      if (!form.biller.category) e.biller = "Choose a category";
      else if (!form.biller.billerId) e.biller = "Choose a biller";
    } else if (form.biller.mode === "CUSTOM") {
      if (!form.payeeName.trim()) e.payeeName = "Payee name is required";
      if (!form.receiverUpiVpa.trim()) e.receiverUpiVpa = "UPI VPA is required";
    }

    if (form.autoPay) {
      if (accounts.length >= 1 && !form.debitAccountId)
        e.debitAccountId = "Please select the debit account";
      if (!form.paymentMethod)
        e.paymentMethod = "Select a UPI ID for AutoPay";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;

    const isCustom = form.biller.mode === "CUSTOM";

    const payload = {
      payee: isCustom ? form.payeeName.trim() : undefined,
      amount: parseFloat(form.amount),
      currency: form.currency || "INR",
      dueDate: form.dueDate,
      recurrenceType: form.recurrenceType,
      recurrenceInterval: form.recurrenceInterval,
      reminderDaysBefore: form.reminderDaysBefore,

      autoPay: !!form.autoPay,
      paymentMethod: form.paymentMethod || null,
      debitAccountId: form.debitAccountId || null, // ✅ keep UUID string

      billerId: isCustom ? null : form.biller.billerId, // ✅ keep UUID string
      receiverUpiVpa: isCustom ? form.receiverUpiVpa.trim() : null,
      receiverAccountNumber: null,
      receiverIfsc: null,
      receiverBankName: null,

      // 👇 force inactive until OTP verified
      active: form.autoPay ? "N" : "Y",
    };

    if (form.autoPay) {
      setPendingPayload(payload);
      setShowPinModal(true);
    } else {
      onSave(payload);
    }
  };

const handlePinSubmit = async (pin) => {
  try {
    await verifyUpi({
      upiId: form.paymentMethod,   // ✅ send UPI address directly
      pin,
    });

    toast.info("PIN verified. OTP sent to your email.");
    setShowPinModal(false);
    setShowOtpModal(true);
  } catch (err) {
    toast.error(err?.response?.data?.error || "Invalid PIN");
    setShowPinModal(false);
  }
};


  const handleOtpSubmit = async (otp) => {
    try {
      await verifyOtpForSchedule({ otp });
      toast.success("OTP verified. Saving payment...");
      onSave(pendingPayload);
    } catch (err) {
      toast.error(err?.response?.data?.error || "Invalid OTP");
    } finally {
      setShowOtpModal(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <h2 className="modal-title">Add Payment</h2>

        <form onSubmit={submit} className="modal-form">
          <BillerChooser
            value={form.biller}
            onChange={(b) => setForm((f) => ({ ...f, biller: b }))}
          />
          {errors.biller && <span className="error">{errors.biller}</span>}

          {form.biller.mode === "CUSTOM" && (
            <>
              <div className="field">
                <label>Payee Name</label>
                <input
                  placeholder="e.g., September House Rent"
                  value={form.payeeName}
                  onChange={(e) =>
                    setForm({ ...form, payeeName: e.target.value })
                  }
                />
                {errors.payeeName && (
                  <span className="error">{errors.payeeName}</span>
                )}
              </div>

              <div className="field">
                <label>Receiver UPI VPA</label>
                <input
                  placeholder="name@bank"
                  value={form.receiverUpiVpa}
                  onChange={(e) =>
                    setForm({ ...form, receiverUpiVpa: e.target.value })
                  }
                />
                {errors.receiverUpiVpa && (
                  <span className="error">{errors.receiverUpiVpa}</span>
                )}
              </div>
            </>
          )}

          <div className="field">
            <label>Amount</label>
            <input
              type="number"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
            {errors.amount && <span className="error">{errors.amount}</span>}
          </div>

          <div className="field">
            <label>Due Date</label>
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
            {errors.dueDate && <span className="error">{errors.dueDate}</span>}
          </div>

          <div className="field">
            <label>Currency</label>
            <select
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
            >
              <option value="INR">INR</option>
              <option value="USD">USD</option>
            </select>
          </div>

          <div className="field">
            <label>Auto Pay</label>
            <select
              value={form.autoPay ? "true" : "false"}
              onChange={(e) =>
                setForm({ ...form, autoPay: e.target.value === "true" })
              }
            >
              <option value="false">No</option>
              <option value="true">Yes</option>
            </select>
          </div>

          {form.autoPay && (
            <>
              <div className="field">
                <label>Debit Account</label>
                <select
                  value={form.debitAccountId}
                  onChange={(e) =>
                    setForm({ ...form, debitAccountId: e.target.value })
                  }
                >
                  <option value="">
                    {accounts.length > 1
                      ? "-- Select account --"
                      : accounts.length === 1
                      ? "Only account will be used"
                      : "-- No accounts --"}
                  </option>
                  {accounts.map((acc) => (
                    <option key={acc.accountId} value={acc.accountId}>
                      {acc.bankName} • {String(acc.accountNumber).slice(-4)} (
                      {acc.accountType})
                    </option>
                  ))}
                </select>
                {errors.debitAccountId && (
                  <span className="error">{errors.debitAccountId}</span>
                )}
              </div>

              <div className="field">
                <label>Payment Method (UPI)</label>
                <select
                  value={form.paymentMethod}
                  onChange={(e) =>
                    setForm({ ...form, paymentMethod: e.target.value })
                  }
                >
                  <option value="">
                    {upiOptions.length
                      ? "-- Select UPI ID --"
                      : "-- No UPI IDs --"}
                  </option>
                  {upiOptions.map((opt, i) => (
                    <option key={i} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {errors.paymentMethod && (
                  <span className="error">{errors.paymentMethod}</span>
                )}
              </div>
            </>
          )}

          <div className="field">
            <label>Recurrence</label>
            <select
              value={form.recurrenceType}
              onChange={(e) =>
                setForm({ ...form, recurrenceType: e.target.value })
              }
            >
              <option value="NONE">None</option>
              <option value="DAILY">Daily</option>
              <option value="WEEKLY">Weekly</option>
              <option value="MONTHLY">Monthly</option>
              <option value="YEARLY">Yearly</option>
            </select>
          </div>

          <div className="field">
            <label>Interval</label>
            <input
              type="number"
              min="1"
              value={form.recurrenceInterval}
              onChange={(e) =>
                setForm({
                  ...form,
                  recurrenceInterval: parseInt(e.target.value || 1, 10),
                })
              }
            />
          </div>

          <div className="field">
            <label>Reminder days before</label>
            <input
              type="number"
              min="0"
              value={form.reminderDaysBefore}
              onChange={(e) =>
                setForm({
                  ...form,
                  reminderDaysBefore: parseInt(e.target.value || 1, 10),
                })
              }
            />
          </div>

          <div className="actions">
            <button type="button" className="btn outline" onClick={onClose} style={{backgroundColor : "#827783"}}>
              Cancel
            </button>
            <button className="btn">Save</button>
          </div>
        </form>
      </div>

      {showPinModal && (
        <PaymentPinModal
          onSubmit={handlePinSubmit}
          onCancel={() => setShowPinModal(false)}
        />
      )}
      {showOtpModal && (
        <PaymentOtpModal
          onSubmit={handleOtpSubmit}
          onCancel={() => setShowOtpModal(false)}
        />
      )}
    </div>
  );
}
