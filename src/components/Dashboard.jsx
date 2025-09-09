// src/components/Dashboard.jsx
import React, { useEffect, useMemo, useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { toast } from "react-toastify";
import {
  fetchPaymentsWithAccounts,
  initiatePay,
  confirmPay,
  verifyUpi,
  getUpiIdsForAccount,
} from "../api/api";
import "./PaymentModal.css";
import "./CalendarCustom.css";
import Reminders from "./Reminders";
import PaymentResultCard from "./PaymentResultCard";
import PaymentPinModal from "./PaymentPinModal";
import PaymentOtpModal from "./PaymentOtpModal";
import PaymentAccountModal from "./PaymentAccountModal";

const SNOOZE_KEY = "tp:snoozeDate";
const todayStr = () => {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
};

const isInCurrentMonth = (iso) => {
  if (!iso) return false;
  const d = new Date(iso);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
};

export default function Dashboard({ payments: parentPayments, setPayments, fetchPayments: refreshPayments }) {
  const [payments, setLocalPayments] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [duePayments, setDuePayments] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [sessionDismissed, setSessionDismissed] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedDatePayments, setSelectedDatePayments] = useState([]);
  const [visibleBalances, setVisibleBalances] = useState({});
  const [paymentResult, setPaymentResult] = useState(null);

  // PIN + OTP flow
  const [showPinModal, setShowPinModal] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [pendingPayment, setPendingPayment] = useState(null);
  const [debitAccountId, setDebitAccountId] = useState(null);
  const [showAccountModal, setShowAccountModal] = useState(false);

  // Balance unlock flow
  const [balanceUpiOptions, setBalanceUpiOptions] = useState([]);
  const [showBalanceUpiModal, setShowBalanceUpiModal] = useState(false);
  const [showBalancePinModal, setShowBalancePinModal] = useState(false);
  const [showBalanceCardModal, setShowBalanceCardModal] = useState(false);
  const [pendingAccountId, setPendingAccountId] = useState(null);
  const [pendingUpiId, setPendingUpiId] = useState(null);

  const paymentsThisMonth = useMemo(
    () => payments.filter((p) => isInCurrentMonth(p.dueDate)),
    [payments]
  );

  useEffect(() => {
    loadPaymentsAndBalance();
  }, []);

  const loadPaymentsAndBalance = () => {
    fetchPaymentsWithAccounts()
      .then((data) => {
        const paymentList = data.payments || [];
        const normalized = paymentList.map((p) => ({
          ...p,
          dueDate: p.dueDate ? String(p.dueDate).substring(0, 10) : "",
        }));

        setLocalPayments(normalized);
        setPayments(normalized);
        setAccounts(data.accounts || []);

        const now = new Date();
        const upcoming3Days = normalized.filter((p) => {
          if (!p.dueDate) return false;
          const due = new Date(p.dueDate);
          const diffDays = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
          return diffDays >= 0 && diffDays <= 3;
        });

        setDuePayments(upcoming3Days);

        const snoozedDate = localStorage.getItem(SNOOZE_KEY);
        if (upcoming3Days.length > 0 && snoozedDate !== todayStr()) {
          setCurrentIndex(0);
          setShowModal(true);
        } else {
          setShowModal(false);
        }
      })
      .catch((err) => {
        console.error(err);
        toast.error("Error fetching payments or accounts");
      });
  };

  // ----------------- PAY NOW -----------------
  const handlePayNow = async (payment) => {
    setPendingPayment(payment);

    if (payment.autoPay) {
      try {
        const resp = await initiatePay({
          scheduledPaymentId: payment.id,
          upiId: payment.paymentMethod || "",
          pin: "" // ignored for autopay
        });
        setPaymentResult(resp);
        toast.success("AutoPay executed successfully");
        setPendingPayment(null);
        loadPaymentsAndBalance();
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

  const handlePinSubmit = async (pin) => {
    try {
      await initiatePay({
        scheduledPaymentId: pendingPayment.id,
        upiId: pendingPayment.paymentMethod,
        pin,
      });
      toast.info("PIN verified. OTP sent to your email.");
      setShowPinModal(false);
      setShowOtpModal(true);
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.error || "Invalid PIN or error while initiating payment.");
      setShowPinModal(false);
      setPendingPayment(null);
    }
  };

  const handleOtpSubmit = async (otp) => {
    try {
      const resp = await confirmPay({
        scheduledPaymentId: pendingPayment.id,
        debitAccountId,
        otp,
      });
      setPaymentResult(resp);
      loadPaymentsAndBalance();
    } catch (err) {
      console.error(err);
      setPaymentResult({
        status: "FAILED",
        payee: pendingPayment.payee,
        amount: pendingPayment.amount,
        executedAt: new Date().toISOString(),
        failureReason: err?.response?.data?.failureReason || "Invalid or expired OTP",
      });
    } finally {
      setShowOtpModal(false);
      setPendingPayment(null);
    }
  };

  // ----------------- BALANCE UNLOCK -----------------
  const requestBalanceUnlock = (accountId) => {
    setPendingAccountId(accountId);
    getUpiIdsForAccount(accountId)
      .then((list) => {
        const normalized =
          (list || []).map((u) => ({
            label: u.label || u.upiAddress || String(u),
            value: u.upiAddress || String(u),
          })) ?? [];
        setBalanceUpiOptions(normalized);
        setShowBalanceUpiModal(true);
      })
      .catch(() => {
        toast.error("No UPI IDs found for this account");
      });
  };

  const handleBalanceUpiSelect = (upiId) => {
    setPendingUpiId(upiId);
    setShowBalanceUpiModal(false);
    setShowBalancePinModal(true);
  };

  const handleBalancePinSubmit = async (pin) => {
    try {
      await verifyUpi({ upiId: pendingUpiId, pin }); // ✅ verify only PIN
      setVisibleBalances((prev) => ({ ...prev, [pendingAccountId]: true }));
      setShowBalancePinModal(false);
      setShowBalanceCardModal(true);
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.error || "Invalid PIN");
    }
  };

  // ----------------- SNOOZE + MODAL MGMT -----------------
  const snoozeForToday = () => {
    localStorage.setItem(SNOOZE_KEY, todayStr());
  };

  const handleCloseForever = (paymentId) => {
    snoozeForToday();
    setSessionDismissed((prev) => {
      const updated = [...prev, paymentId];
      if (updated.length >= duePayments.length) setShowModal(false);
      else setCurrentIndex((prevIndex) => (prevIndex + 1) % duePayments.length);
      return updated;
    });
  };

  const tileContent = ({ date, view }) => {
    if (view === "month") {
      const dailyPayments = payments.filter(
        (p) => new Date(p.dueDate).toDateString() === date.toDateString()
      );
      if (dailyPayments.length > 0) {
        const totalAmount = dailyPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
        return (
          <div className="calendar-marker1">
            <span className="dot"></span>
            <span style={{marginTop:0, marginBottom:0}} className="amount">₹{totalAmount}</span>
          </div>
        );
      }
    }
    return null;
  };

  const handleDateClick = (date) => {
    const filtered = payments.filter(
      (p) => new Date(p.dueDate).toDateString() === date.toDateString()
    );
    setSelectedDate(date);
    setSelectedDatePayments(filtered);
  };

  const visibleDuePayments = duePayments.filter((p) => !sessionDismissed.includes(p.id));

  return (
    <div className="page">
      <PaymentResultCard result={paymentResult} onClose={() => setPaymentResult(null)} />

      {showPinModal && (
        <PaymentPinModal
          onSubmit={handlePinSubmit}
          onCancel={() => {
            setShowPinModal(false);
            setPendingPayment(null);
          }}
        />
      )}

      {showOtpModal && (
        <PaymentOtpModal
          onSubmit={handleOtpSubmit}
          onCancel={() => {
            setShowOtpModal(false);
            setPendingPayment(null);
          }}
        />
      )}

      {showAccountModal && (
        <PaymentAccountModal
          accounts={accounts}
          onConfirm={handleAccountConfirm}
          onCancel={() => {
            setShowAccountModal(false);
            setPendingPayment(null);
          }}
        />
      )}

      {showBalanceUpiModal && (
        <div className="modall-overlay">
          <div className="modall">
            <h3>Select UPI ID</h3>
            <select
              onChange={(e) => handleBalanceUpiSelect(e.target.value)}
              defaultValue=""
            >
              <option value="" disabled>
                -- Select UPI ID --
              </option>
              {balanceUpiOptions.map((opt, i) => (
                <option key={i} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <div className="modal-buttons">
              <button className="btn-cancel" onClick={() => setShowBalanceUpiModal(false)} style={{backgroundColor : "#827783"}}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showBalancePinModal && (
        <PaymentPinModal
          onSubmit={handleBalancePinSubmit}
          onCancel={() => {
            setShowBalancePinModal(false);
            setPendingAccountId(null);
            setPendingUpiId(null);
          }}
        />
      )}

      {showBalanceCardModal && (
        <div className="modall-overlay">
          <div className="modall">
            <h3>Account Balance</h3>
            <p style={{ fontSize: 22, fontWeight: "bold" }}>
              ₹{accounts.find((a) => a.accountId === pendingAccountId)?.balance}
            </p>
            <button
              className="btn-cancel"
              onClick={() => {
                setShowBalanceCardModal(false);
                setVisibleBalances((prev) => ({
                  ...prev,
                  [pendingAccountId]: false,
                }));
              }}
              style={{backgroundColor : "#827783"}}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* BANK ACCOUNTS SECTION */}
      <div className="tp-card1" style={{ marginBottom: "30px" }}>
        <h2 className="a" style={{ marginTop: 0, color: "#6d28d9", marginLeft: 0, textAlign: 'left', width: '100%'  }}>Bank Accounts</h2>
        {accounts.length > 0 ? (
          <div style={{ display: "flex", gap: 20, overflowX: "auto", padding: "10px 4px 14px" }}>
            {accounts.map((acc) => {
              const last4 = String(acc.accountNumber || "").slice(-4);
              const show = !!visibleBalances[acc.accountId];
              return (
                <div
                  key={acc.accountId}
                  style={{
                    flex: "0 0 320px",
                    background: "#fff",
                    borderRadius: 14,
                    boxShadow: "0 6px 16px rgba(0,0,0,.06)",
                    padding: "14px 16px",
                    minHeight: 90,
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: 18 }}>
                    {acc.bankName} <span style={{ fontWeight: 700 }}>(XXXXXX{last4})</span>
                  </h3>
                  <p
                    style={{
                      margin: "10px 0 0",
                      fontSize: 14,
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      flexWrap: "wrap",
                    }}
                  >
                    <strong>Balance:</strong>{" "}
                    <span>{show ? `₹${acc.balance}` : "******"}</span>
                    <span style={{ opacity: 0.7 }}>[{(acc.accountType || "").toUpperCase()}]</span>
                    <button
                      onClick={() => requestBalanceUnlock(acc.accountId)}
                      title={show ? "Hide" : "Show"}
                      style={{
                        border: "1px solid #e5e7eb",
                        background: "#fff",
                        borderRadius: 8,
                        padding: "4px 6px",
                        cursor: "pointer",
                      }}
                    >
                      👁
                    </button>
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <p>No accounts found</p>
        )}
      </div>

      {/* TWO COLUMNS: Payments + Calendar */}
      <div className="cards-row" style={{ alignItems: "flex-start", gap: 20 }}>
        {/* LEFT COLUMN - Payments */}
        <div className="card1 big" style={{ flex: 1 }}>
          <h3 style={{textAlign: "left"}}>Payments This Month</h3>
          <div className="cards-grid">
            {paymentsThisMonth.length > 0 ? (
              paymentsThisMonth.map((p) => (
                <div className="bill-card1" key={p.id}>
                  <h3 style={{fontSize: 18}}>
                    {p.payee} <span style={{color:"#6d28d9" ,fontWeight: 700, marginLeft: 8, fontSize:18}} className="amount">₹{p.amount}</span>
                  </h3>
                  <p>Due: {p.dueDate}</p>
                  <p>Method: {p.paymentMethod}</p>
                  {(p.debitAccount?.accountNumber || p.debitAccountNumber) && (
                    <p>
                      Debit From: ****
                      {String(p.debitAccount?.accountNumber || p.debitAccountNumber).slice(-4)}
                    </p>
                  )}
                  <div style={{ marginTop: 8 }}>
                    <button className="btn-pay" onClick={() => handlePayNow(p)}>
                      Pay Now
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p style={{ padding: "10px", color: "#777" }}>No payments scheduled for this month.</p>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div style={{ width: 350, display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Calendar Card */}
          <div className="card1">
            <h3 style={{ color: "#6d28d9" }}>Payment Calendar</h3>
            <Calendar onChange={setSelectedDate} onClickDay={handleDateClick} value={selectedDate} tileContent={tileContent} />
            {selectedDatePayments.length > 0 && (
              <div style={{ marginTop: 10 }}>
                <h4 style={{fontSize:15 , alignItems : "left"}}>Payments on {selectedDate.toDateString()}:</h4>
                <ul>
                  {selectedDatePayments.map((p) => (
                    <li key={p.id}>
                      {p.payee} - ₹{p.amount}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* DUE PAYMENTS MODAL */}
      {showModal && visibleDuePayments.length > 0 && visibleDuePayments[currentIndex] && (
        <div className="modall-overlay">
          <div className="payment-card-modal">
            <button
              className="close-btn"
              onClick={() => handleCloseForever(visibleDuePayments[currentIndex].id)}
              title="Snooze until tomorrow"
            >
              ✕
            </button>
            <h3>{visibleDuePayments[currentIndex].payee}</h3>
            <p className="amount">₹{visibleDuePayments[currentIndex].amount}</p>
            <p>Due: {visibleDuePayments[currentIndex].dueDate}</p>
            <p>Method: {visibleDuePayments[currentIndex].paymentMethod}</p>
            <div className="modal-actions">
              <button className="btn-pay" onClick={() => handlePayNow(visibleDuePayments[currentIndex])}>
                Pay Now
              </button>
              <button
                className="btn-remind"
                onClick={() => {
                  localStorage.setItem(SNOOZE_KEY, todayStr());
                  setSessionDismissed((prev) => {
                    const updated = [...prev, visibleDuePayments[currentIndex].id];
                    if (updated.length >= duePayments.length) setShowModal(false);
                    else setCurrentIndex((prevIndex) => (prevIndex + 1) % visibleDuePayments.length);
                    return updated;
                  });
                }}
              >
                Remind Me Tomorrow
              </button>

            </div>
            {visibleDuePayments.length > 1 && (
              <div className="modal-navigation">
                <button onClick={() => setCurrentIndex((prev) => (prev - 1 + visibleDuePayments.length) % visibleDuePayments.length)}>
                  ◀
                </button>
                <span>
                  {currentIndex + 1}/{visibleDuePayments.length}
                </span>
                <button onClick={() => setCurrentIndex((prev) => (prev + 1) % visibleDuePayments.length)}>▶</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
