// src/components/Navbar.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, LayoutGrid } from "lucide-react";

function Navbar() {
  const [open, setOpen] = useState(false);


  return (
    <header
      className="w-full border-b fixed top-0 z-50"
      role="banner"
      style={{
        background: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(10px)",
        borderColor: "rgba(99, 102, 241, 0.08)",
      }}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-3 lg:px-3.5">
        <div className="flex items-center justify-between py-3">
          {/* Logo Section */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div
              className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center font-bold text-white"
              style={{
                background: "linear-gradient(90deg,#8b5cf6,#7c3aed)",
                boxShadow: "0 8px 22px rgba(124, 58, 237, 0.12)",
              }}
            >
              BB
            </div>
            <div className="min-w-0">
              <div className="truncate font-semibold text-purple-900">Budget Bounty</div>
              <div className="truncate text-gray-500 font-bold text-sm">Manage your expenses</div>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-2 ml-4">
            <NavLink label="Digital Payments" to="/home" />
            <NavLink label="Cost Control" to="/costcontrol" />
            <NavLink label="Timed Payments" to="/timedpayment" />
            <NavLink label="Tax wise" to="/taxwise" /> {/* ✅ FIXED */}
            <NavLink label="Reward System" to="/rewards" />
          </nav>

          {/* Hamburger + Icon */}
          <div className="flex items-center gap-2 ml-4">
            <div className="md:hidden">
              <button
                onClick={() => setOpen((s) => !s)}
                aria-expanded={open}
                aria-label={open ? "Close menu" : "Open menu"}
                className="p-2 rounded-md"
                style={{ color: "#4c1d95" }}
              >
                {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
            <div className="hidden sm:flex">
              <button className="p-2 rounded-md text-purple-900 bg-white">
                <LayoutGrid className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden border-t bg-white">
          <div className="px-3 pt-2 pb-4 space-y-1">
            <MobileNavLink label="Digital Payments" to="/home" />
            <MobileNavLink label="Cost Control" to="/costcontrol" />
            <MobileNavLink label="Timed Payments" to="/timedpayment" />
            <MobileNavLink label="Tax wise" to="/taxwise" /> {/* ✅ FIXED */}
            <MobileNavLink label="Reward System" to="/rewards" />
          </div>
        </div>
      )}
    </header>
  );
}

// ✅ NavLink uses React Router Link
function NavLink({ label, to }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors"
      style={{ color: "#5b21b6" }}
    >
      <span className="truncate">{label}</span>
    </Link>
  );
}

// ✅ MobileNavLink also uses Link
function MobileNavLink({ label, to }) {
  return (
    <Link
      to={to}
      className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors"
      style={{ color: "#5b21b6" }}
    >
      {label}
    </Link>
  );
}
export default Navbar;