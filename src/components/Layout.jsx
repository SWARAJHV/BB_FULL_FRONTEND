import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Navbar_tp"; // we reuse your Navbar as the top bar
import "./Layout.css";

export default function Layout() {
  return (
    <div className="tp-shell">
      <Sidebar />
      <div className="tp-main">
        <Topbar />
        <main className="tp-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
