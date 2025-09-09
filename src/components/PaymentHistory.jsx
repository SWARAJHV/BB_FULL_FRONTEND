// src/components/PaymentHistory.jsx
import React, { useEffect, useState } from "react";
import { fetchHistory } from "../api/api";
import PaymentResultCard from "./PaymentResultCard";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable"; // ✅ Correct import
import "./PaymentHistory.css";

function maskAccount(acc) {
  if (!acc) return "";
  const last4 = acc.slice(-4);
  return `****${last4}`;
}

export default function PaymentHistory() {
  const [rows, setRows] = useState([]);
  const [filters, setFilters] = useState({
    payee: "",
    senderBank: "",
    sender: "",
    receiver: "",
    status: "",
    fromDate: "",
    toDate: "",
  });

  const [selectedPayment, setSelectedPayment] = useState(null);

  useEffect(() => {
    fetchHistory()
      .then(setRows)
      .catch((err) => {
        console.error("Error fetching payment history:", err);
      });
  }, []);

  const handleChange = (e) => {
    setFilters((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const filteredRows = rows.filter((r) => {
    const payeeMatch = filters.payee
      ? (r.payee || "").toLowerCase().includes(filters.payee.toLowerCase())
      : true;

    const senderBankMatch = filters.senderBank
      ? (r.senderBankName || "")
          .toLowerCase()
          .includes(filters.senderBank.toLowerCase())
      : true;

    const senderMatch = filters.sender
      ? (r.senderUpiVpa || "").toLowerCase().includes(filters.sender.toLowerCase()) ||
        (r.senderAccountNumber || "").toLowerCase().includes(filters.sender.toLowerCase())
      : true;

    const receiverMatch = filters.receiver
      ? (r.receiverUpiVpa || "").toLowerCase().includes(filters.receiver.toLowerCase())
      : true;

    const statusMatch = filters.status ? r.status === filters.status : true;

    const date = r.executedAt ? new Date(r.executedAt) : null;
    const from = filters.fromDate ? new Date(filters.fromDate) : null;
    const to = filters.toDate ? new Date(filters.toDate) : null;

    const dateMatch =
      (!from || (date && date >= from)) && (!to || (date && date <= to));

    return (
      payeeMatch &&
      senderBankMatch &&
      senderMatch &&
      receiverMatch &&
      statusMatch &&
      dateMatch
    );
  });

  // ✅ Download PDF (styled like table)
  const handleDownloadPDF = () => {
    const doc = new jsPDF("landscape");
    doc.setFontSize(16);
    doc.text("Payment History", 14, 15);

    autoTable(doc, {
      head: [[
        "Payee",
        "Sender Bank",
        "Sender UPI",
        "Receiver UPI",
        "Amount",
        "Executed At",
        "Status",
        "Reason",
        "Rewards",
      ]],
      body: filteredRows.map((r) => [
        r.payee,
        r.senderBankName || "-",
        r.senderUpiVpa || "-",
        r.receiverUpiVpa || "-",
        `₹${r.amount}`,
        r.executedAt ? new Date(r.executedAt).toLocaleString() : "-",
        r.status,
        r.status === "SUCCESS" ? "Payment successful" : r.failureReason || "-",
        r.rewardPoints || 0,
      ]),
      startY: 25,
      theme: "grid",
      styles: { fontSize: 10 },
      headStyles: { fillColor: [109, 40, 217] }, // purple theme
      alternateRowStyles: { fillColor: [245, 240, 255] }, // zebra
    });

    doc.save("PaymentHistory.pdf");
  };

  const [loadingEmail, setLoadingEmail] = useState(false);

const handleEmailPDF = async () => {
  try {
    const token = localStorage.getItem("token"); // your JWT

    const payload = {
      payee: filters.payee || null,
      senderBank: filters.senderBank || null,
      sender: filters.sender || null,
      receiver: filters.receiver || null,
      status: filters.status || null,
      fromDate: filters.fromDate ? filters.fromDate : null,  // ✅ safe
      toDate: filters.toDate ? filters.toDate : null,        // ✅ safe
    };

    const res = await fetch("http://localhost:8080/api/payment-history/email-pdf", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      alert("📧 PDF has been sent to your registered email.");
    } else {
      const msg = await res.text();
      alert("❌ Failed to request PDF via email: " + msg);
    }
  } catch (err) {
    console.error(err);
    alert("Error requesting PDF: " + err.message);
  }
};




  return (
    <div className="page">
      <h2>Payment History</h2>

      {/* ✅ Filters */}
      <div className="filters sticky-filters">
        <input
          type="text"
          name="payee"
          placeholder="Payee"
          value={filters.payee}
          onChange={handleChange}
        />
        <input
          type="text"
          name="senderBank"
          placeholder="Sender Bank"
          value={filters.senderBank}
          onChange={handleChange}
        />
        <input
          type="text"
          name="sender"
          placeholder="Sender (UPI/Acc No)"
          value={filters.sender}
          onChange={handleChange}
        />
        <input
          type="text"
          name="receiver"
          placeholder="Receiver (UPI)"
          value={filters.receiver}
          onChange={handleChange}
        />
        <select name="status" value={filters.status} onChange={handleChange}>
          <option value="">All Status</option>
          <option value="SUCCESS">Success</option>
          <option value="FAILED">Failed</option>
          <option value="PENDING">Pending</option>
        </select>

        <label className="date-label">
          From:
          <input
            type="date"
            name="fromDate"
            value={filters.fromDate}
            onChange={handleChange}
          />
        </label>

        <label className="date-label">
          To:
          <input
            type="date"
            name="toDate"
            value={filters.toDate}
            onChange={handleChange}
          />
        </label>

        <button
          className="clear-btn"
          onClick={() =>
            setFilters({
              payee: "",
              senderBank: "",
              sender: "",
              receiver: "",
              status: "",
              fromDate: "",
              toDate: "",
            })
          }
        >
          Clear
        </button>

        {/* ✅ PDF Buttons */}
        <button className="export-btn" onClick={handleDownloadPDF}>
          📄 Download PDF
        </button>
        <button className="export-btn" onClick={handleEmailPDF}>
          📧 Email PDF
        </button>
      </div>

      {/* ✅ Scrollable Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Payee</th>
              <th>Sender Bank A/c</th>
              <th>Sender UPI ID</th>
              <th>Receiver UPI ID</th>
              <th>Amount</th>
              <th>Executed At</th>
              <th>Status</th>
              <th>Reason</th>
              <th>Rewards</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan="9">No matching payment history found</td>
              </tr>
            ) : (
              filteredRows.map((r, idx) => (
                <tr
                  key={r.id}
                  className={`clickable-row ${idx % 2 === 0 ? "even" : "odd"}`}
                  onClick={() => setSelectedPayment(r)}
                  style={{ cursor: "pointer" }}
                >
                  <td>{r.payee}</td>
                  <td>
                    {r.senderBankName
                      ? `${r.senderBankName}${r.senderIfsc ? " • " + r.senderIfsc : ""}${
                          r.senderAccountNumber
                            ? " • " + maskAccount(r.senderAccountNumber)
                            : ""
                        }`
                      : "-"}
                  </td>
                  <td>{r.senderUpiVpa || "-"}</td>
                  <td>{r.receiverUpiVpa || "-"}</td>
                  <td>₹{r.amount}</td>
                  <td>{r.executedAt ? new Date(r.executedAt).toLocaleString() : "-"}</td>
                  <td>{r.status}</td>
                  <td>
                    {r.status === "SUCCESS"
                      ? "Payment successful"
                      : r.failureReason || "-"}
                  </td>
                  <td>{r.rewardPoints || 0}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ✅ Modal for details */}
      {selectedPayment && (
        <PaymentResultCard
          result={selectedPayment}
          onClose={() => setSelectedPayment(null)}
        />
      )}
    </div>
  );
}
