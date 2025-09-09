// import { StrictMode } from 'react'
// import { createRoot } from 'react-dom/client'
// import './index.css'
// import App from './App.jsx'

// createRoot(document.getElementById('root')).render(
//   <StrictMode>
//     <App />
//   </StrictMode>,
// ) 

import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import App5 from "./App5.jsx"
import "./index.css";   // ✅ Tailwind styles
import Navbar from "./components/Navbar.jsx"; 
import Footer from "./components/Footer.jsx";

// ReactDOM.createRoot(document.getElementById("root")).render(
//     <>
//   <BrowserRouter>
//     <Navbar />
//     <App />
//     <Footer />
//   </BrowserRouter>
//   </>
// );
// src/main.jsx

import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import RequireAuth from "./components/RequireAuth";
import Login from "./components/Login";
import Home from "./components/Home";
import PageNotFound from "./components/PageNotFound";
import PaymentLoading from "./components/PaymentLoading";
import TransactionSuccess from "./components/TransactionSuccess";
import IMPSTransferForm from "./components/IMPSTransferForm";
import UPISearch from "./components/UPISearch";
import NEFTTransferForm from "./components/NEFTTransferForm";
import RTGSTransferForm from "./components/RTGSTransferForm";
import TransactionStatus from "./components/TransactionStatus";
import TransferHome from "./components/TranferHome"; // hub
import UPITransferForm from "./components/UPITransferForm";
import TransactionHistory from "./components/TransactionHistory";
import OTP from "./components/OTP";
import UpiPin from "./components/UpiPin";
import BeneficiariesLanding from "./components/BeneficiariesLanding";
import ManageBeneficiaries from "./components/ManageBeneficiaries";
import CreateBeneficiary from "./components/CreateBeneficiary";
import BeneficiaryOTP from "./components/BeneficiaryOTP";
import BeneficiarySuccess from "./components/BeneficiarySuccess";
import RiskOtp from "./components/RiskOtp";
import PaymentGateway from "./components/PaymentGateway"
import { AuthProvider } from "./auth/AuthContext";
import Landing from "./Landing.jsx";
import App1 from "./App1.jsx"
import App3 from "./App3.jsx"
import AppCC from "./AppCC.jsx"
import AdminApp from "./apps/admin/AdminApp.jsx";

const router = createBrowserRouter([
  // Public
  {path:"/app",element:<App/>},
   {
    path: "/taxwise",
    element: (
      <RequireAuth>
        <App1 />
      </RequireAuth>
    ),
  },
   {
    path: "/costcontrol",
    element: (
      <RequireAuth>
        <AppCC />
      </RequireAuth>
    ),
  },
    
   {
    path: "/timedpayment/*",
    element: (
      <RequireAuth>
        <App3 />
      </RequireAuth>
    ),
  },
  // {path:"/Landing",element:<Landing/>},
  { path: "/login", element: <Login/> },
  { path: "/otp", element: <RiskOtp /> },
  // {
  //   path: "/rewards/admin/*",
  //   element: (
  //     <RequireAuth>
  //       <AdminApp />
  //     </RequireAuth>
  //   )
  // },
  // {
  //   path: "/rewards/admin/home",
  //   element: (
  //     <RequireAuth>
  //       <Dashboard />
  //     </RequireAuth>
  //   ),
  // },
  // {
  //   path: "/rewards/admin/users",
  //   element: (
  //     <RequireAuth>
  //       <Users />
  //     </RequireAuth>
  //   ),
  // },
  // {
  //   path: "/rewards/admin/rewards",
  //   element: (
  //     <RequireAuth>
  //       <Rewards />
  //     </RequireAuth>
  //   ),
  // },
  // {
  //   path: "/rewards/admin/activities",
  //   element: (
  //     <RequireAuth>
  //       <Activities />
  //     </RequireAuth>
  //   ),
  // },
  // {
  //   path: "/rewards/admin/goals",
  //   element: (
  //     <RequireAuth>
  //       <Goals />
  //     </RequireAuth>
  //   ),
  // },
  // {
  //   path: "/rewards/admin/partners",
  //   element: (
  //     <RequireAuth>
  //       <Partners />
  //     </RequireAuth>
  //   ),
  // },
  // {
  //   path: "/rewards/admin/catalog",
  //   element: (
  //     <RequireAuth>
  //       <RewardCatalogs />
  //     </RequireAuth>
  //   ),
  // },
  // {
  //   path: "/rewards/admin/redemptions",
  //   element: (
  //     <RequireAuth>
  //       <Redemptions />
  //     </RequireAuth>
  //   ),
  // },
  // {
  //   path: "/rewards/admin/*",
  //   element: <Navigate to="/rewards/admin/home" replace />,
  // },
  //   {
  //   path: "/rewards/user/home",
  //   element: <HomePage />,
  // },
  // {
  //   path: "/rewards/user/dashboard",
  //   element: <Dashboard user={user} />,
  // },
  // {
  //   path: "/rewards/user/profile",
  //   element: <ProfilePage user={user} />,
  // },
  // {
  //   path: "/rewards/user/partners",
  //   element: <PartnersPage />,
  // },
  // {
  //   path: "/rewards/user/partners/:categoryId",
  //   element: <CategoryDetailPage />,
  // },
  // {
  //   path: "/rewards/user/transactions",
  //   element: <TransactionsPage user={user} />,
  // },
  // {
  //   path: "/rewards/user/redeem",
  //   element: <RedeemPage user={user} />,
  // },
  // {
  //   path: "/rewards/user/rewards",
  //   element: <RewardsPage />,
  // },
  // {
  //   path: "/rewards/user/about",
  //   element: <AboutPage />,
  // },
  // {
  //   path: "/rewards/user/terms",
  //   element: <TermsPage />,
  // },
  // {
  //   path: "/rewards/user/*",
  //   element: <Navigate to="/rewards/user/home" replace />,
  // },
  {
    path:"/rewards/*",
    element:(
      <RequireAuth>
        <App5/>
      </RequireAuth>
    )
  },
  {
    path: "/",
    element: (
        <Landing/>
        // {/* <TransferHome /> */}
    ),
  },
  {
    path: "/payment/success/:TNXID",
    element: (
      <RequireAuth>
        <TransactionSuccess />
      </RequireAuth>
    ),
  },
  {
    path: "/payment/processing/:TNXID",
    element: (
      <RequireAuth>
        <PaymentLoading />
      </RequireAuth>
    ),
  },
  {
    path: "/payment/type=imps",
    element: (
      <RequireAuth>
        <IMPSTransferForm />
      </RequireAuth>
    ),
  },
  {
    path: "/payment/type=neft",
    element: (
      <RequireAuth>
        <NEFTTransferForm />
      </RequireAuth>
    ),
  },
  {
    path: "/payment/type=rtgs",
    element: (
      <RequireAuth>
        <RTGSTransferForm />
      </RequireAuth>
    ),
  },
  {
    path: "/status",
    element: (
      <RequireAuth>
        <TransactionStatus />
      </RequireAuth>
    ),
  },
  {
    path: "/home",
    element: (
      <RequireAuth>
        <TransferHome />
      </RequireAuth>
    ),
  },
  {
    path: "/payment/type=UPI",
    element: (
      <RequireAuth>
        <UPITransferForm />
      </RequireAuth>
    ),
  },
  // ⛔️ removed :userID — history must be session-scoped
  {
    path: "/payment/history",
    element: (
      <RequireAuth>
        <TransactionHistory />
      </RequireAuth>
    ),
  },
  {
    path: "/payment/OAUTH/:id",
    element: (
      <RequireAuth>
        <OTP />
      </RequireAuth>
    ),
  },
  {
    path: "/payment/upi-search",
    element: (
      <RequireAuth>
        <UPISearch />
      </RequireAuth>
    ),
  },
  {
    path: "/payment/upi-pin/:transactionId",
    element: (
      <RequireAuth>
        <UpiPin />
      </RequireAuth>
    ),
  },
  {
    path: "/beneficiaries",
    element: (
      <RequireAuth>
        <BeneficiariesLanding />
      </RequireAuth>
    ),
  },
  {
    path: "/beneficiaries/manage",
    element: (
      <RequireAuth>
        <ManageBeneficiaries />
      </RequireAuth>
    ),
  },
  {
    path: "/beneficiaries/create",
    element: (
      <RequireAuth>
        <CreateBeneficiary />
      </RequireAuth>
    ),
  },
  {
    path: "/beneficiaries/otp/:beneficiaryId",
    element: (
      <RequireAuth>
        <BeneficiaryOTP />
      </RequireAuth>
    ),
  },
  {
    path: "/beneficiaries/success/:benfId",
    element: (
      <RequireAuth>
        <BeneficiarySuccess />
      </RequireAuth>
    ),
  },
  {
    path:"/paymentgateway",
    element:(
      <RequireAuth>
    <PaymentGateway/>
    </RequireAuth>
    ),

  },

  // 404
  { path: "*", element: <PageNotFound /> },
  
]);

createRoot(document.getElementById("root")).render(
  
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>

);
// 
