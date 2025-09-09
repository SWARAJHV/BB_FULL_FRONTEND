// src/components/SideNav.jsx
import React, { useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../css/SideNav.css";

export default function SideNav() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const toggle = useCallback(() => setOpen(v => !v), []);
  const close  = useCallback(() => setOpen(false), []);

  const go = useCallback((path) => {
    if (path && path !== location.pathname) navigate(path);
    close();
  }, [navigate, location.pathname, close]);

  return (
    <>
      {/* Hamburger */}
      <button className="sn-hamburger" aria-label="menu" onClick={toggle}>
        <span/><span/><span/>
      </button>

      {/* Overlay (click to close) */}
      <div
        className={`sn-overlay ${open ? "open" : ""}`}
        onClick={close}
        aria-hidden={!open}
      />

      {/* Drawer */}
      <aside className={`sn-drawer ${open ? "open" : ""}`} role="navigation">
        <div className="sn-header">
          <div className="sn-title">Menu</div>
          <button className="sn-close" onClick={close} aria-label="close">×</button>
        </div>

        <nav className="sn-items">
          <button className="sn-item" onClick={() => go("/home")}>Home</button>
          <button className="sn-item" onClick={() => go("/beneficiaries")}>Beneficiaries</button>
          <button className="sn-item" onClick={() => go("/payment/history")}>Transactions</button>
          <button className="sn-item" onClick={() => go("/contact")}>Contact</button>
        </nav>
      </aside>
    </>
  );
}
