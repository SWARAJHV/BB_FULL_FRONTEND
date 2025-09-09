// src/layouts/AppShell.jsx
import React from "react";
import { Outlet } from "react-router-dom";
import RequireAuth from "../components/RequireAuth";
import SideNavigation from "../components/SideNavigation"; // your sidebar

export default function AppShell() {
  return (
    <RequireAuth>
      <div className="app-shell">
        <SideNavigation />
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </RequireAuth>
  );
}
