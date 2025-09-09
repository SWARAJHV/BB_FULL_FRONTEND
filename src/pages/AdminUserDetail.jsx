import React, { useEffect, useState, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  adminGetUser,
  adminGetUserAccounts,
  adminGetUserUpiIds,
  adminGetUserScheduled,
  adminDeleteUserScheduled,
} from "../api/admin";
import { toast } from "react-toastify";


const INR = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });

export default function AdminUserDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const userId = id;

  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("profile"); // profile | accounts | upi | scheduled
  const [accounts, setAccounts] = useState([]);
  const [upi, setUpi] = useState([]);
  const [scheduled, setScheduled] = useState([]);

  // Load profile info
  useEffect(() => {
    adminGetUser(userId)
      .then(setUser)
      .catch(() => {
        toast.error("User not found");
        nav("/admin");
      });
  }, [userId, nav]);

  // Per-tab loaders
  useEffect(() => {
    if (tab === "accounts") {
      adminGetUserAccounts(userId).then(setAccounts).catch(() => setAccounts([]));
    } else if (tab === "upi") {
      adminGetUserUpiIds(userId).then(setUpi).catch(() => setUpi([]));
    } else if (tab === "scheduled") {
      adminGetUserScheduled(userId).then(setScheduled).catch(() => setScheduled([]));
    }
  }, [tab, userId]);

 const onDeleteScheduled = async (schedId) => {
  if (!window.confirm("Delete this scheduled payment?")) return;
  try {
    await adminDeleteUserScheduled(userId, schedId);
    setScheduled(prev => prev.filter(p => p.id !== schedId));
    toast.success("Scheduled payment deleted");
  } catch (e) {
    toast.error(e?.response?.data?.message || "Failed to delete scheduled payment");
  }
};


  const profileCounts = useMemo(() => {
    return {
      acc: user?.bankAccounts?.length ?? accounts.length ?? 0,
      upi: user?.upiIds?.length ?? upi.length ?? 0,
    };
  }, [user, accounts.length, upi.length]);

  const fmtDate = (iso) => (iso ? new Date(iso).toLocaleString() : "-");

  return (
    <div className="page">
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Link to="/timedpayment/admin" className="btn outline">← Back</Link>
        <h2 style={{ margin: 0 }}>User Detail</h2>
      </div>

      {!user ? (
        <p style={{ opacity: 0.8, marginTop: 12 }}>Loading…</p>
      ) : (
        <>
          {/* Header card */}
          <div className="card1" style={{ marginTop: 12 ,textAlign:"left"}}>
            <h3 style={{ marginTop: 0, marginBottom: 6 }}>{user.name}</h3>
            <div style={{ opacity: 0.9 }}>Email: {user.email}</div>
            <div style={{ opacity: 0.9 }}>Points: {user.points ?? 0}</div>
            <div style={{ opacity: 0.9 }}>Admin: {user.appAdmin ? "Yes" : "No"}</div>
          </div>

          {/* Tabs */}
          <div className="tabs">
            <button
              className={`tab-btn ${tab === "profile" ? "active" : ""}`}
              onClick={() => setTab("profile")}
            >
              Profile
            </button>
            <button
              className={`tab-btn ${tab === "accounts" ? "active" : ""}`}
              onClick={() => setTab("accounts")}
            >
              Bank Accounts
            </button>
            <button
              className={`tab-btn ${tab === "upi" ? "active" : ""}`}
              onClick={() => setTab("upi")}
            >
              UPI IDs
            </button>
            <button
              className={`tab-btn ${tab === "scheduled" ? "active" : ""}`}
              onClick={() => setTab("scheduled")}
            >
              Scheduled Payments
            </button>
          </div>

          {/* PROFILE */}
          {tab === "profile" && (
            <div className="card1" style={{ marginTop: 12 , textAlign:"left"}}>
              <p>
                <b>Registered:</b> {fmtDate(user.registeredAt)}
              </p>
              <p>
                <b>PAN:</b> {user.pan || "-"}
              </p>
              <p>
                <b>Total accounts:</b> {profileCounts.acc}
              </p>
              <p>
                <b>Total UPI IDs:</b> {profileCounts.upi}
              </p>
            </div>
          )}

          {/* ACCOUNTS */}
          {tab === "accounts" && (
            <div className="card1" style={{ marginTop: 12 }}>
              <h3 style={{ marginTop: 0 }}>Bank Accounts</h3>
              {accounts.length === 0 ? (
                <p style={{ opacity: 0.8 }}>No accounts</p>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Bank</th>
                      <th>Account No</th>
                      <th>Type</th>
                      <th>IFSC</th>
                      <th>Name</th>
                      <th>Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accounts.map((a) => (
                      <tr key={a.accountId}>
                        <td>{a.bankName}</td>
                        <td>{a.accountNumber}</td>
                        <td>{a.accountType}</td>
                        <td>{a.ifsc}</td>
                        <td>{a.accountName}</td>
                        <td>{INR.format(Number(a.balance || 0))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* UPI */}
          {tab === "upi" && (
            <div className="card1" style={{ marginTop: 12 }}>
              <h3 style={{ marginTop: 0 }}>UPI IDs</h3>
              {upi.length === 0 ? (
                <p style={{ opacity: 0.8 }}>No UPI IDs</p>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>UPI ID</th>
                      <th>Address</th>
                      <th>Linked Account</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upi.map((u) => (
                      <tr key={u.upiId}>
                        <td>{u.upiId}</td>
                        <td>{u.upiAddress}</td>
                        <td>
                          {u.account
                            ? `${u.account.bankName} • ${u.account.accountNumber}`
                            : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* SCHEDULED */}
          {tab === "scheduled" && (
            <div className="card1" style={{ marginTop: 12 }}>
              <h3 style={{ marginTop: 0 }}>Scheduled Payments</h3>
              {scheduled.length === 0 ? (
                <p style={{ opacity: 0.8 }}>No scheduled payments</p>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Payee</th>
                      <th>Amount</th>
                      <th>Due Date</th>
                      <th>AutoPay</th>
                      <th>Method</th>
                      <th>Debit Account</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {scheduled.map((p) => (
                      <tr key={p.id}>
                        <td>{p.payee}</td>
                        <td>{INR.format(Number(p.amount || 0))}</td>
                        <td>{p.dueDate}</td>
                        <td>{p.autoPay ? "Yes" : "No"}</td>
                        <td>{p.paymentMethod || "-"}</td>
                        <td>
                          {p.debitAccount
                            ? `${p.debitAccount.bankName} • ${String(p.debitAccount.accountNumber).slice(-4)}`
                            : "-"}
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <button className="btn danger" onClick={() => onDeleteScheduled(p.id)}>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
