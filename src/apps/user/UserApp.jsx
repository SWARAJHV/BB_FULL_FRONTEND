import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// User components & pages
import Navbar from '../../components/user/Navbar';
import Dashboard from '../../pages/user/Dashboard';
import PartnersPage from '../../pages/user/PartnersPage';
import CategoryDetailPage from '../../pages/user/CategoryDetailPage';
import TransactionsPage from '../../pages/user/TransactionsPage';
import RedeemPage from '../../pages/user/RedeemPage';
import ProfilePage from '../../pages/user/ProfilePage';
import RewardsPage from '../../pages/user/RewardsPage';
import HomePage from '../../pages/user/HomePage';
import AboutPage from '../../pages/user/AboutPage';
import TermsPage from '../../pages/user/TermsPage';

// User styles
import './UserApp.css';
import './UserTheme.css';

export default function UserApp({ user, onLogout }) {
  return (
    <div className="user-app">
      <Navbar currentUser={user} onLogout={onLogout} />
      <div className="user-content">
        <Routes>
          <Route path="" element={<HomePage />} />
          <Route path="user/dashboard" element={<Dashboard user={user} />} />
          <Route path="user/profile" element={<ProfilePage user={user} />} />
          <Route path="user/partners" element={<PartnersPage />} />
          <Route path="user/partners/:categoryId" element={<CategoryDetailPage />} />
          <Route path="user/transactions" element={<TransactionsPage user={user} />} />
          <Route path="user/redeem" element={<RedeemPage user={user} />} />
          <Route path="user/rewards" element={<RewardsPage />} />
          <Route path="user/about" element={<AboutPage />} />
          <Route path="user/terms" element={<TermsPage />} />
          <Route path="user/*" element={<Navigate to="" replace />} />
        </Routes>
      </div>
    </div>
  );
}
