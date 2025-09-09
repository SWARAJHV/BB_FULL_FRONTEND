import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../auth/AuthContext_Tp";
import "./Sidebar.css";

export default function Sidebar() {
  const { user } = useAuth();

  // Helper for active link styling
  const linkClass = ({ isActive }) =>
    "tp-link" + (isActive ? " active" : "");

  return (
    <aside className="tp-sidebar">
      <div className="tp-logo">💸 BudgetBounty</div>

      <nav className="tp-nav">
        {/* <NavLink to="/" end className={linkClass}>
          <span>Dashboard</span>
        </NavLink> */}

        <div className="tp-section">Payments</div>
        <NavLink to="/timedpayment" className={linkClass}>
          <span>Timed-Payment Scheduling</span>
        </NavLink>

        

        {/* Optional: Admin
        {user?.appAdmin && (
          <>
            <div className="tp-section">Admin</div>
            <NavLink to="/admin" className={linkClass}>
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/admin/billers" className={linkClass}>
              <span>Billers</span>
            </NavLink>
          </>
        )} */}
      </nav>

      {/* Bottom user panel */}
      <div className="tp-userbox">
        <div className="tp-avatar">
          {String(user?.name || user?.email || "U").charAt(0).toUpperCase()}
        </div>
        <div className="tp-userinfo">
          <div className="tp-username">
            {user?.name || user?.email || "User"}
          </div>
          <div className="tp-userrole">Signed in</div>
        </div>
      </div>
    </aside>
  );
}
