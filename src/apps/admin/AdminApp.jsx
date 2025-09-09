import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';

// Admin components & pages
import Sidebar from '../../components/admin/Sidebar';
import Dashboard from '../../pages/admin/Dashboard';
import Users from '../../pages/admin/Users';
import Rewards from '../../pages/admin/Rewards';
import Activities from '../../pages/admin/Activities';
import Goals from '../../pages/admin/Goals';
import Partners from '../../pages/admin/Partners';
import RewardCatalogs from '../../pages/admin/RewardCatalogs';
import Redemptions from '../../pages/admin/Redemptions';

// Admin styles
import './AdminApp.css';
import './AdminTheme.css';

export default function AdminApp({ user, onLogout }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !user.id) {
      navigate('/rewards/admin/home');
      return;
    }
    setLoading(false);
  }, [user, navigate]);

  if (loading) {
    return <div className="admin-app">Loading admin panel...</div>;
  }

  return (
    <div className="admin-app">
      <div className="admin-app-container">
        <Sidebar user={user} onLogout={onLogout} />
        <main className="admin-main-content">
          <div className="admin-content-wrapper">
            <Routes>
            <Route path="" element={<Dashboard />} />
            <Route path="admin/users" element={<Users />} />
            <Route path="admin/rewards" element={<Rewards />} />
            <Route path="admin/activities" element={<Activities />} />
            <Route path="admin/goals" element={<Goals />} />
            <Route path="admin/partners" element={<Partners />} />
            <Route path="admin/catalog" element={<RewardCatalogs />} />
            <Route path="admin/redemptions" element={<Redemptions />} />
            <Route path="admin/*" element={<Navigate to="" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}
