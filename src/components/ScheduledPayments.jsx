// src/components/ScheduledPayments.jsx
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import BillForm from "./BillForm";
import {
  fetchPayments as apiFetchPayments,
  createPayment as apiCreatePayment,
  updatePayment as apiUpdatePayment,
  deletePayment as apiDeletePayment,
  getPaymentMethods,
  fetchPaymentsWithAccounts,
  getUpiIdsForAccount,
  initiatePay,
  confirmPay,
  verifyUpi,
  verifyOtpForSchedule,
} from "../api/api";
import PaymentResultCard from "./PaymentResultCard";
import PaymentPinModal from "./PaymentPinModal";
import PaymentOtpModal from "./PaymentOtpModal";
import PaymentAccountModal from "./PaymentAccountModal";
import "./ScheduledPayments.css";

export default function ScheduledPayments({ payments, setPayments, fetchPayments }) {
  const [editPayment, setEditPayment] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [paymentOptions, setPaymentOptions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [upiOptionsEdit, setUpiOptionsEdit] = useState([]);
  const [paymentResult, setPaymentResult] = useState(null);

  // PayNow + Edit modal states
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [pendingPayment, setPendingPayment] = useState(null);
  const [debitAccountId, setDebitAccountId] = useState(null);
  const [editMode, setEditMode] = useState(false); // ✅ track if PIN/OTP is for edit

  useEffect(() => {
    getPaymentMethods().then(setPaymentOptions).catch(() => {});
  }, []);

  useEffect(() => {
    fetchPaymentsWithAccounts()
      .then((data) => setAccounts(data.accounts || []))
      .catch(() => setAccounts([]));
  }, []);

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reload = () => {
    if (fetchPayments) return fetchPayments();
    return apiFetchPayments().then((list) => {
      const normalized = (list || []).map((p) => ({
        ...p,
        dueDate: p.dueDate ? String(p.dueDate).substring(0, 10) : "",
      }));
      setPayments(normalized);
    });
  };

  const handleSaveNewPayment = (newPayment) => {
    apiCreatePayment(newPayment)
      .then(() => {
        toast.success("Payment added successfully");
        setShowAddForm(false);
        reload();
      })
      .catch(() => toast.error("Error adding payment"));
  };

  const resolveDebitAccountId = (payment) =>
    payment?.debitAccountId ||
    (payment?.debitAccount && payment.debitAccount.accountId) ||
    null;

  const openEdit = (p) => {
    const debitId = resolveDebitAccountId(p);
    setEditPayment({
      ...p,
      debitAccountId: debitId || "",
      autoPay: Boolean(p.autoPay),
      paymentMethod: p.paymentMethod || "",
    });
  };

  useEffect(() => {
    if (editPayment && !editPayment.autoPay) {
      setUpiOptionsEdit([]);
      setEditPayment((prev) =>
        prev ? { ...prev, debitAccountId: "", paymentMethod: "" } : prev
      );
    }
  }, [editPayment?.autoPay]);

  useEffect(() => {
    const accountId = editPayment?.debitAccountId;
    if (!editPayment || !editPayment.autoPay || !accountId) {
      setUpiOptionsEdit([]);
      return;
    }

    getUpiIdsForAccount(accountId)
      .then((list) => {
        const normalized =
          (list || []).map((u) => ({
            label: u.label || u.upiAddress || String(u),
            value: u.upiAddress || String(u),
          })) ?? [];
        setUpiOptionsEdit(normalized);

        setEditPayment((prev) => {
          if (!prev) return prev;
          const ok = normalized.some((o) => o.value === prev.paymentMethod);
          return ok ? prev : { ...prev, paymentMethod: "" };
        });
      })
      .catch(() => {
        setUpiOptionsEdit([]);
        setEditPayment((prev) =>
          prev ? { ...prev, paymentMethod: "" } : prev
        );
      });
  }, [editPayment?.debitAccountId, editPayment?.autoPay]);

  // ------------------ EDIT SUBMIT ------------------
  const handleEditSubmit = () => {
  if (!editPayment) return;

  if (editPayment.autoPay) {
    if (!editPayment.debitAccountId) {
      toast.error("Please select a debit account");
      return;
    }
    if (!editPayment.paymentMethod) {
      toast.error("Please select a UPI ID");
      return;
    }

    // ✅ Close edit form before opening PIN modal
    setPendingPayment(editPayment);
    setEditMode(true);
    setEditPayment(null);   // 👈 close the edit modal
    setShowPinModal(true);  // 👈 now PIN modal is on top
    return;
  }

  // Non-autopay → save directly
  const payload = {
    ...editPayment,
    amount: Number(editPayment.amount),
    debitAccountId: editPayment.debitAccountId || null,
  };

  apiUpdatePayment(editPayment.id, payload)
    .then(() => {
      toast.success("Payment updated");
      setEditPayment(null);
      reload();
    })
    .catch(() => toast.error("Error updating payment"));
};


  // ------------------ DELETE ------------------
  const handleDelete = (id) => {
    apiDeletePayment(id)
      .then(() => {
        toast.success("Payment deleted");
        reload();
      })
      .catch(() => toast.error("Error deleting payment"));
  };

  // ------------------ PAY NOW FLOW ------------------
  const handlePayNow = async (payment) => {
    setPendingPayment(payment);

    if (payment.autoPay) {
      try {
        const resp = await initiatePay({
          scheduledPaymentId: payment.id,
          upiId: payment.paymentMethod || "",
          pin: "",
        });
        setPaymentResult(resp);
        toast.success("AutoPay executed successfully");
        setPendingPayment(null);
        reload();
      } catch (err) {
        console.error(err);
        toast.error(err?.response?.data?.error || "Error executing AutoPay");
        setPendingPayment(null);
      }
      return;
    }

    setShowAccountModal(true);
  };

  const handleAccountConfirm = (accountId, upiId) => {
    setDebitAccountId(accountId);
    pendingPayment.paymentMethod = upiId;
    setShowAccountModal(false);
    setShowPinModal(true);
  };

  // ------------------ PIN + OTP HANDLERS ------------------
  const handlePinSubmit = async (pin) => {
    try {
      if (editMode) {
        // verification for edit → enable AutoPay
        await verifyUpi({ upiId: pendingPayment.paymentMethod, pin });
        toast.info("PIN verified. OTP sent to your email.");
        setShowPinModal(false);
        setShowOtpModal(true);
      } else {
        // normal manual payment
        await initiatePay({
          scheduledPaymentId: pendingPayment.id,
          upiId: pendingPayment.paymentMethod,
          pin,
        });
        toast.info("PIN verified. OTP sent to your email.");
        setShowPinModal(false);
        setShowOtpModal(true);
      }
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.error || "Invalid PIN");
      setShowPinModal(false);
      setPendingPayment(null);
      setEditMode(false);
    }
  };

  const handleOtpSubmit = async (otp) => {
  try {
    if (editMode) {
      // ✅ AutoPay setup verification (NOT actual payment)
      await verifyOtpForSchedule({
        otp,
        scheduledPaymentId: pendingPayment.id, // pass ID so backend can mark verified
      });

      const payload = {
        ...pendingPayment,
        amount: Number(pendingPayment.amount),
        debitAccountId: pendingPayment.debitAccountId || null,
        autoPay: true,
      };

      await apiUpdatePayment(pendingPayment.id, payload);

      toast.success("AutoPay verified & saved successfully");
      setEditPayment(null);
      reload();
    } else {
      // ✅ Manual payment flow
      const resp = await confirmPay({
        scheduledPaymentId: pendingPayment.id,
        debitAccountId,
        otp,
        upiId: pendingPayment.paymentMethod,
      });
      setPaymentResult(resp);
      reload();
    }
  } catch (err) {
    console.error(err);
    toast.error(err?.response?.data?.error || "Invalid or expired OTP");
  } finally {
    setShowOtpModal(false);
    setPendingPayment(null);
    setEditMode(false);
  }
};


  // ✅ Detect non-autopay payments
  const nonAutoPayPayments = payments.filter(
    (p) => !p.autoPay || !p.paymentMethod
  );

  return (
    <div className="page-container">
      <h2>Scheduled Payments</h2>

      {nonAutoPayPayments.length > 0 && (
        <marquee className="marquee-warning" behavior="scroll" direction="left">
          ⚠️ You have {nonAutoPayPayments.length} scheduled payment(s) without AutoPay.
          Please ensure you pay them manually to avoid missing deadlines.
        </marquee>
      )}

      <PaymentResultCard
        result={paymentResult}
        onClose={() => setPaymentResult(null)}
      />

      {showAccountModal && (
        <>
        {console.log("Rendering account modal", accounts)}
        <PaymentAccountModal
          accounts={accounts}
          onConfirm={handleAccountConfirm}
          onCancel={() => {
            setShowAccountModal(false);
            setPendingPayment(null);
          }}
        />
        </>
      )}

      {showPinModal && (
        <PaymentPinModal
          onSubmit={handlePinSubmit}
          onCancel={() => {
            setShowPinModal(false);
            setPendingPayment(null);
            setEditMode(false);
          }}
        />
      )}

      {showOtpModal && (
        <PaymentOtpModal
          onSubmit={handleOtpSubmit}
          onCancel={() => {
            setShowOtpModal(false);
            setPendingPayment(null);
            setEditMode(false);
          }}
        />
      )}

      <div className="cards-container">
        <div className="add-card" onClick={() => setShowAddForm(true)}>
          <span className="plus-icon" style={{color:"#6d28d9"}}>+</span>
          <span className="icon-text" style={{color:"#6d28d9"}}>Add Bill</span>
        </div>

        {payments.map((p) => (
          <div key={p.id} className="payment-card">
            <h3>
              {p.payee} ₹{p.amount}
            </h3>
            <p><strong>Due:</strong> {p.dueDate}</p>
            <p><strong>Method:</strong> {p.paymentMethod || "❌ Not set (Manual Payment)"}</p>
            {(p.debitAccount?.accountNumber || p.debitAccountNumber) && (
              <p>
               <strong>Debit From:</strong>  ****
                {String(
                  p.debitAccount?.accountNumber || p.debitAccountNumber
                ).slice(-4)}
              </p>
            )}
            {p.receiverUpiVpa && <p><strong>Receiver UPI:</strong> {p.receiverUpiVpa}</p>}

            {p.receiverAccountNumber && <p><strong>Receiver Acc:</strong>{p.receiverAccountNumber}</p>}
            
            {p.createdAt && <p><strong>Created:</strong> {String(p.createdAt).substring(0, 10)}</p>}
  
            <div className="card-buttons">
              <button className="btn-edit" onClick={() => openEdit(p)}>
                Edit
              </button>
              <button className="btn-pay" onClick={() => handlePayNow(p)}>
                Pay Now
              </button>
              <button className="btn-delete" onClick={() => handleDelete(p.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {showAddForm && (
        <BillForm
          onClose={() => setShowAddForm(false)}
          onSave={handleSaveNewPayment}
        />
      )}

      {editPayment && (
        <div className="modall-overlay">
          <div className="modall">
            <h3>Edit Payment</h3>
            <input
              value={editPayment.payee}
              onChange={(e) =>
                setEditPayment({ ...editPayment, payee: e.target.value })
              }
            />
            <input
              type="number"
              value={editPayment.amount}
              onChange={(e) =>
                setEditPayment({ ...editPayment, amount: e.target.value })
              }
            />
            <input
              type="date"
              value={editPayment.dueDate}
              onChange={(e) =>
                setEditPayment({ ...editPayment, dueDate: e.target.value })
              }
            />
            <label>
              Auto Pay
              <select
                value={editPayment.autoPay ? "true" : "false"}
                onChange={(e) =>
                  setEditPayment({
                    ...editPayment,
                    autoPay: e.target.value === "true",
                  })
                }
              >
                <option value="false">No</option>
                <option value="true">Yes</option>
              </select>
            </label>
            {editPayment.autoPay && (
              <label>
                Debit Account
                <select
                  value={editPayment.debitAccountId ?? ""}
                  onChange={(e) =>
                    setEditPayment({
                      ...editPayment,
                      debitAccountId: e.target.value,
                    })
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
              </label>
            )}
            {editPayment.autoPay && editPayment.debitAccountId && (
              <label>
                Payment Method (UPI)
                <select
                  value={editPayment.paymentMethod || ""}
                  onChange={(e) =>
                    setEditPayment({
                      ...editPayment,
                      paymentMethod: e.target.value,
                    })
                  }
                >
                  <option value="">
                    {upiOptionsEdit.length
                      ? "-- Select UPI ID --"
                      : "-- No UPI IDs --"}
                  </option>
                  {upiOptionsEdit.map((opt, i) => (
                    <option key={i} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <div className="modal-buttons">
              <button className="btn-save" onClick={handleEditSubmit}>
                Save
              </button>
              <button
                className="btn-cancel"
                onClick={() => setEditPayment(null)}
                style={{backgroundColor : "#827783"}}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
