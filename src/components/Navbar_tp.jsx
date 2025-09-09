// src/components/Navbar.jsx
import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "./Navbar.css";
import { useAuth } from "../auth/AuthContext_Tp";
import AddBankAccountForm from "./AddBankAccountForm";
import AddUpiIdForm from "./AddUpiIdForm";
import { fetchMe } from "../api/api";
 import useSessionUser from "../hooks/useSessionUser";

export default function Navbar() {
   const { user, logout, setAuth } = useAuth();

  // Modal toggles
  const [showBankModal, setShowBankModal] = useState(false);
  const [showUpiModal, setShowUpiModal] = useState(false);

  const navigate = useNavigate();


  const tabClass = ({ isActive }) =>
    "tp-tab" + (isActive ? " active" : "");

  return (
    <>
      <header className="tp-topbar">
        <div className="tp-top-left">
          
          {/* Back/Home button with browser tooltip (title) */}
          <button
            className="tp-btn outline"
            onClick={() => navigate("/")}
            style={{ marginRight: 12 }}
            title="Go to home page"
            aria-label="Go to home page"
          >
            ← Home
          </button>
          {user && (
            <>
              <NavLink to="/timedpayment" end className={tabClass}>
                Dashboard
              </NavLink>
              <NavLink to="/timedpayment/scheduled" className={tabClass}>
                Scheduled
              </NavLink>
              <NavLink to="/timedpayment/accounts" className={tabClass}>
                Accounts
              </NavLink>
              <NavLink to="/timedpayment/history" className={tabClass}>
                History
              </NavLink>

              {/* Admin-only tabs */}
              {user.appAdmin && (
                <>
                  <NavLink to="/timedpayment/admin" end className={tabClass}>
                    Admin
                  </NavLink>
                  <NavLink to="/timedpayment/admin/billers" className={tabClass}>
                    Billers
                  </NavLink>
                </>
              )}
            </>
          )}
        </div>

        <div className="tp-top-right">
          {user && (
            <>
              <span className="tp-points">⭐ {user.points ?? 0} pts</span>
              <span className={`tp-mode ${user.appAdmin ? "admin" : "user"}`}>
                {user.appAdmin ? "Admin Mode" : "User Mode"}
              </span>
              <span className="tp-user">{user.name || user.email}</span>
             {/* <button className="tp-btn" onClick={logout}>Logout</button> */}
            </>
          )}

        </div>
      </header>

      {/* Modals */}
      {showBankModal && (
        <AddBankAccountForm onClose={() => setShowBankModal(false)} />
      )}
      {showUpiModal && (
        <AddUpiIdForm onClose={() => setShowUpiModal(false)} />
      )}
    </>
  );
}
