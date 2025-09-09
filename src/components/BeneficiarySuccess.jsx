// src/components/BeneficiarySuccess.jsx
import React from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import "../css/BeneficiarySuccess.css";
import { useAuth } from "../auth/AuthContext";
import SideNav from "./SideNav";
export default function BeneficiarySuccess() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { beneficiaryId: idFromParams } = useParams();
  const { status /*, user */ } = useAuth(); // ✅ user is available if you need it

  // Session gates
  if (status === "checking") return <div>Loading…</div>;
  if (status === "no") {
    window.location.href = "/login";
    return null;
  }

  // Prefer state, fall back to route param
  const beneficiaryId = state?.beneficiaryId || idFromParams || "";

  return (
    <div className="sn-shell">
      <SideNav />
    <div className="ben-success-hero">
      <div className="ben-success-card">
        <h2 className="ben-success-title">Beneficiary added!</h2>
        <p className="ben-success-sub">
          {beneficiaryId ? (
            <>
              ID <code className="mono">{beneficiaryId}</code> has been added successfully.
            </>
          ) : (
            <>Your beneficiary was added successfully.</>
          )}
        </p>
        <div className="ben-success-actions">
          {/* ✅ Do NOT pass userId around; server derives it from session */}
          <button className="btn outline" onClick={() => navigate("/beneficiaries")}>
            View Beneficiaries
          </button>
          <button className="btn primary" onClick={() => navigate("/home", { replace: true })}>
            Back to Home
          </button>
        </div>
      </div>
    </div>
    </div>
  );
}
