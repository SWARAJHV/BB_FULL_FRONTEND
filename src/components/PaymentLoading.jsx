// src/components/PaymentLoading.jsx
import React, { useEffect, useMemo } from "react";
import "../css/PaymentLoading.css";
import AdsCarousel from "./AdsCarousel";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../api/fetcher";
import { useAuth } from "../auth/AuthContext";

// Adjust this if your BE path differs:
// e.g. `/me/transactions/${id}/status` or `/me/payment/status/${id}`
const statusPath = (id) => `/me/transactions/${encodeURIComponent(id)}/status`;

export default function PaymentLoading() {
  const location = useLocation();
  const navigate = useNavigate();
  const { transactionId: txnFromUrl } = useParams();
  const { transactionId: txnFromState } = location.state || {};
  const { status } = useAuth(); // ✅ gate by session

  const transactionId = useMemo(
    () => txnFromUrl || txnFromState || "",
    [txnFromUrl, txnFromState]
  );

  useEffect(() => {
    if (status === "no") {
      window.location.replace("/login");
      return;
    }
    if (status !== "ok") return; // wait for session
    if (!transactionId) {
      navigate("/error");
      return;
    }

    let cancelled = false;
    const interval = setInterval(async () => {
      try {
        const res = await apiFetch(`/payment/status/${transactionId}`);
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const data = await res.json();

        if (cancelled) return;
        if (data.done) {
          clearInterval(interval);
          if (data.success) {
            navigate(`/payment/success/${transactionId}`, { state: { transactionId } });
          } else {
            navigate("/pagenotfound");
          }
        }
      } catch (error) {
        clearInterval(interval);
        if (!cancelled) {
          console.error("Error fetching payment status:", error);
          navigate("/error");
        }
      }
    }, 2000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [status, transactionId, navigate]);

  if (status === "checking") {
    return (
      <div className="payment-loading-bg">
        <div className="payment-card loading">
          <div className="success-check"><div className="spinner-ring"></div></div>
          <div className="loading-text">Checking session…</div>
          <div className="desc">Please wait…</div>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-loading-bg">
      <div className="payment-card loading">
        <div className="success-check"><div className="spinner-ring"></div></div>
        <div className="loading-text">Payment Initiated</div>
        <div className="desc">Please wait, processing your payment...</div>
        <div className="ad-banner"><AdsCarousel /></div>
        <div className="progress-bar stripes"><div className="progress-animated" /></div>
      </div>
    </div>
  );
}
