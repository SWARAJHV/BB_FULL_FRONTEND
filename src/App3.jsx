import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import ScheduledPayments from "./components/ScheduledPayments";
import CalendarView from "./components/CalendarView";
import Reminders from "./components/Reminders";
import PaymentHistory from "./components/PaymentHistory";
import ManageAccounts from "./components/ManageAccounts";

import Login from "./pages/Login";
import Register from "./pages/Register";

import { fetchPayments } from "./api/api";
import { AuthProvider } from "./auth/AuthContext_Tp";
import ProtectedRoute from "./auth/ProtectedRoute";
import AdminRoute from "./auth/AdminRoute";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUserDetail from "./pages/AdminUserDetail";
import AdminBillers from "./pages/AdminBillers";

import "./styles3.css";

import "react-toastify/dist/ReactToastify.css";

export default function App3() {
  const [payments, setPayments] = useState([]);

  const loadPayments = () => {
    fetchPayments()
      .then((list) => {
        const normalized = (list || []).map((p) => ({
          ...p,
          dueDate: p.dueDate ? String(p.dueDate).substring(0, 10) : "",
        }));
        setPayments(normalized);
      })
      .catch((err) => console.error("Error fetching payments", err));
  };

  useEffect(() => {}, []);


  
  return (
    <>
    <AuthProvider>
    
      {/* <BrowserRouter>*/}
        <Routes> 
          {/* Public */}
          <Route path="login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected shell */}
          <Route
            element={
              //  <ProtectedRoute>
                <Layout />
              // </ProtectedRoute> 
            }
          >
            <Route
              path=""
              element={
                <Dashboard
                  payments={payments}
                  setPayments={setPayments}
                  fetchPayments={loadPayments}
                />
              }
            />
            <Route
              path="scheduled"
              element={
                <ScheduledPayments
                  payments={payments}
                  setPayments={setPayments}
                  fetchPayments={loadPayments}
                />
              }
            />
            <Route path="calendar" element={<CalendarView payments={payments} />} />
            <Route path="reminders" element={<Reminders />} />
            <Route path="history" element={<PaymentHistory />} />
            <Route path="accounts" element={<ManageAccounts />} />


            {/* Admin (still protected + admin-only) */}
            <Route
              path="admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
            <Route
              path="admin/billers"
              element={
                <AdminRoute>
                  <AdminBillers />
                </AdminRoute>
              }
            />
            <Route
              path="admin/users/:id"
              element={
                <AdminRoute>
                  <AdminUserDetail />
                </AdminRoute>
              }
            />
          </Route>
         </Routes> 

        <ToastContainer position="top-right" />
      {/*  </BrowserRouter> */}
    </AuthProvider>
    </>
  );
}
