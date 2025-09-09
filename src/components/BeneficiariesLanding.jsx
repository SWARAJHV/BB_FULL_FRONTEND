import React from "react";
import { useNavigate } from "react-router-dom";
import "../css/BeneficiariesLanding.css";   // styles for this page
import { apiFetch } from "../api/fetcher";
import SideNav from "./SideNav";
export default function BeneficiaryLanding() {
  const navigate = useNavigate();

  return (
    <div className="sn-shell">
      <SideNav />
    <div className="transferpage-root">
      {/* Purple header (same as Transfers) */}
      <div className="transferpage-purple-top">
        <div className="transfer-heading">BENEFICIARIES</div>
      </div>

      {/* White dashboard card */}
      <div className="transferpage-content">
        <div className="transfer-box">
          <div className="section-title" style={{ marginBottom: 16, marginTop: 12 }}>
            Quick Actions
          </div>

          {/* Create Beneficiary */}
          <button
            type="button"
            className="bb-action"
            onClick={() => navigate("/beneficiaries/create")}
          >
            <div className="bb-left">
              <span className="bb-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="9" cy="9" r="3.6" />
                  <path d="M3.8 19c.4-3 3.3-5 6.2-5s5.8 2 6.2 5" />
                  <path d="M18.5 7v5M16 9.5h5" />
                </svg>
              </span>
              <div className="bb-text">
                <div className="bb-title">Add New Beneficiary</div>
                <div className="bb-sub">Add a new payee for  transfers</div>
              </div>
            </div>
            <div className="bb-right">
              <span className="bb-badge">New</span>
            </div>
          </button>

          {/* Manage Beneficiaries */}
          <button
            type="button"
            className="bb-action"
            onClick={() => navigate("/beneficiaries/manage")}
          >
            <div className="bb-left">
              <span className="bb-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="5" width="18" height="14" rx="2.5" />
                  <path d="M7 9h10M7 12h6M7 15h8" />
                </svg>
              </span>
              <div className="bb-text">
                <div className="bb-title">Manage Beneficiaries</div>
                <div className="bb-sub">View, edit, or delete saved payees</div>
              </div>
            </div>
            <div className="bb-right">
              <svg className="bb-arrow" width="22" height="22" viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </div>
          </button>

          <div className="secured-note">Secured by end-to-end encryption</div>
        </div>
      </div>
    </div>
    </div>
  );
}
