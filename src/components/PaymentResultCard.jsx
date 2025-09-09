// src/components/PaymentResultCard.jsx
import React, { useEffect, useRef } from "react";
import { Printer, Download, Share2, X, MessageCircle } from "lucide-react"; 
import { jsPDF } from "jspdf";
import { QRCodeCanvas } from "qrcode.react";
import "./PaymentResultCard.css";

export default function PaymentResultCard({ result, onClose }) {
  if (!result) return null;

  const txnId = result.txnId || result.providerTxnId || "-";

  const {
    status,
    payee,
    amount,
    executedAt,
    failureReason,
    paymentMethod,
    senderBankName,
    senderUpiVpa,
    receiverBankName,
    receiverUpiVpa,
  } = result;

  const receiptRef = useRef(null);
  const qrRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 40000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Payment Receipt", 20, 20);

    doc.setFontSize(12);
    doc.text(`Status: ${status}`, 20, 40);
    doc.text(`Payee: ${payee}`, 20, 50);
    doc.text(`Amount: ₹${amount}`, 20, 60);
    doc.text(`Date: ${new Date(executedAt).toLocaleString()}`, 20, 70);
    doc.text(`Txn ID: ${txnId}`, 20, 80);
    doc.text(`Sender Bank: ${senderBankName || "-"}`, 20, 90);
    doc.text(`Sender UPI: ${senderUpiVpa || "-"}`, 20, 100);
    doc.text(`Receiver Bank: ${receiverBankName || "-"}`, 20, 110);
    doc.text(`Receiver UPI: ${receiverUpiVpa || "-"}`, 20, 120);
    if (status === "FAILED") {
      doc.text(`Reason: ${failureReason || "Unknown"}`, 20, 130);
    }
    doc.save(`PaymentReceipt_${txnId}.pdf`);
  };

  const handleShare = async () => {
    try {
      const shareText = `Payment Receipt\nPayee: ${payee}\nAmount: ₹${amount}\nStatus: ${status}\nTxn ID: ${txnId}`;
      if (navigator.share) {
        await navigator.share({
          title: "Payment Receipt",
          text: shareText,
        });
      } else {
        alert("Sharing not supported on this browser.");
      }
    } catch (err) {
      console.error("Share failed", err);
    }
  };

  const handleWhatsAppShare = () => {
    const msg = encodeURIComponent(
      `Payment Receipt\nPayee: ${payee}\nAmount: ₹${amount}\nStatus: ${status}\nTxn ID: ${txnId}`
    );
    window.open(`https://wa.me/?text=${msg}`, "_blank");
  };

  return (
    <div className="payment-overlay">
      <div
        className={`payment-result-card ${status.toLowerCase()}`}
        ref={receiptRef}
      >
        <div className="card-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2>
            {status === "SUCCESS" ? "✔️ Payment Successful" : "❌ Payment Failed"}
          </h2>
          <button onClick={onClose} className="icon-btn" title="Close">
            <X size={20} />
          </button>
        </div>

        <div className="card-body">
          <p><strong>Payee:</strong> {payee}</p>
          <p><strong>Sender Bank:</strong> {senderBankName || "-"}</p>
          <p><strong>Sender UPI ID:</strong> {senderUpiVpa || "-"}</p>
          <p><strong>Receiver Bank:</strong> {receiverBankName || "-"}</p>
          <p><strong>Receiver UPI ID:</strong> {receiverUpiVpa || "-"}</p>
          <p><strong>Payment Method:</strong> {paymentMethod}</p>
          <p><strong>Amount Paid:</strong> ₹{amount}</p>
          <p><strong>Date:</strong> {new Date(executedAt).toLocaleString()}</p>
          <p><strong>Transaction ID:</strong> {txnId}</p>
          {status === "FAILED" && (
            <p className="failure"><strong>Reason:</strong> {failureReason || "Unknown"}</p>
          )}
        </div>

        <div className="card-footer" style={{ display: "flex", gap: "10px" }}>
          <button onClick={() => window.print()} className="icon-btn" title="Print">
            <Printer size={18} />
          </button>
          <button onClick={handleDownloadPDF} className="icon-btn" title="Download PDF">
            <Download size={18} />
          </button>
          <button onClick={handleShare} className="icon-btn" title="Share">
            <Share2 size={18} />
          </button>
          <button onClick={handleWhatsAppShare} className="icon-btn" title="WhatsApp">
            <MessageCircle size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
