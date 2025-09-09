import React, { useState, useEffect } from 'react';
import Navigation from './components/NavigationCC';
import BudgetTracker from './sections/BudgetTracker';
import RewardsSection from './sections/RewardsSection';
import ReportsSection from './sections/ReportsSection';
import AdminSection from './sections/AdminSection';
import LoginSignup from './sections/LoginSignUp';
import { usersApi } from './services/api';
import { DEFAULT_USER_ID } from './config/api';

export default function App() {
  const [currentView, setCurrentView] = useState('budget');
  const [user, setUser] = useState({ name: 'John Doe', email: 'john@example.com', points: 0 });
  const [userLoading, setUserLoading] = useState(true);

  // Budget Tracker State
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("Groceries");
  const [budgetLimits, setBudgetLimits] = useState({
    "Groceries": 5000, "Entertainment": 3000, "Transport": 2000,
    "Dining Out": 4000, "Bills": 8000, "Shopping": 3500, "Fashion": 5000, "Health": 2500
  });

  const [form, setForm] = useState({ label: "", amount: "" });

  const [toast, setToast] = useState(null);

  // Rewards & Redemption State
  const [availableRewards, setAvailableRewards] = useState([]);

  // Notification History State (for admin)
  const [notificationHistory, setNotificationHistory] = useState([]);

  const [notificationSettings, setNotificationSettings] = useState({
    budgetAlerts: true,
    rewardNotifications: true,
    weeklyReports: false,
    referralUpdates: true,
    frequency: 'immediate',
    channels: {
      email: true,
      sms: false,
      push: true,
    },
    thresholds: {
      warningAt: 75,  // Send warning at 75% budget usage
      alertAt: 100,   // Send alert at 100% budget usage
    }
  });



  // Admin State
  const [adminMode, setAdminMode] = useState(false); // false = user, true = admin


  // Admin-specific state
  const [allUsers] = useState([]);

  // categoryRewards 
  const [categoryRewards, setCategoryRewards] = useState({
    "Groceries": { pointsPercentage: 10, bonusPoints: 5 },
    "Entertainment": { pointsPercentage: 8, bonusPoints: 3 },
    "Transport": { pointsPercentage: 12, bonusPoints: 6 },
    "Dining Out": { pointsPercentage: 7, bonusPoints: 4 },
    "Bills": { pointsPercentage: 15, bonusPoints: 10 },
    "Shopping": { pointsPercentage: 6, bonusPoints: 2 },
    "Health": { pointsPercentage: 20, bonusPoints: 15 }
  });

  // budgetFeatures
  const [budgetFeatures, setBudgetFeatures] = useState({
    budgetTracking: true,
    rewardsSystem: true,
    reports: true,
    referrals: true
  });

  // Referral State
  const [referralCode] = useState("BUDGET2025");
  const [referrals] = useState([
    { id: 1, name: "Alice Smith", joined: "2025-08-01", points: 25 },
    { id: 2, name: "Bob Johnson", joined: "2025-08-05", points: 25 }
  ]);

  // Fetch user data from backend
  const fetchUserData = async () => {
    try {
      setUserLoading(true);
      const userData = await usersApi.getById(DEFAULT_USER_ID);
      setUser({
        name: userData.name,
        email: userData.email,
        points: userData.points || 0
      });
    } catch (error) {
      console.error('Error fetching user data:', error);
      // Keep default user data if fetch fails
    } finally {
      setUserLoading(false);
    }
  };

  // Refresh user points (can be called from child components)
  const refreshUserPoints = async () => {
    try {
      const userData = await usersApi.getById(DEFAULT_USER_ID);
      setUser(prev => ({
        ...prev,
        points: userData.points || 0
      }));
    } catch (error) {
      console.error('Error refreshing user points:', error);
    }
  };

  // Fetch user data on component mount
  useEffect(() => {
    fetchUserData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      
      <Navigation
        currentView={currentView}
        setCurrentView={setCurrentView}
        user={user}
        userLoading={userLoading}
        adminMode={adminMode}
        setAdminMode={(newMode) => {
          setAdminMode(newMode);
          setCurrentView(newMode ? 'admin' : 'budget'); // switch default view
        }}
      />

      {currentView === 'budget' && budgetFeatures.budgetTracking && !adminMode && (
        <BudgetTracker
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          form={form}
          setForm={setForm}
          user={user}
          setToast={setToast}
          budgetLimits={budgetLimits}
        />
      )}

      {currentView === 'rewards' && budgetFeatures.rewardsSystem && !adminMode && (
        <RewardsSection
          setToast={setToast}
          onPointsUpdate={refreshUserPoints}
          referralCode={referralCode}
          referrals={referrals}
        />
      )}

      {currentView === 'reports' && budgetFeatures.reports && !adminMode && (
        <ReportsSection
          userId={DEFAULT_USER_ID}
        />
      )}


      {currentView === 'admin' && adminMode && (
        <AdminSection
          categories={categories}
          setCategories={setCategories}
          budgetLimits={budgetLimits}
          setBudgetLimits={setBudgetLimits}
          categoryRewards={categoryRewards}
          setCategoryRewards={setCategoryRewards}
          allUsers={allUsers}
          availableRewards={availableRewards}
          setAvailableRewards={setAvailableRewards}
          budgetFeatures={budgetFeatures}
          setBudgetFeatures={setBudgetFeatures}
          notificationHistory={notificationHistory}
          setNotificationHistory={setNotificationHistory}
          notificationSettings={notificationSettings}
          setNotificationSettings={setNotificationSettings}
          setToast={setToast}
        />
      )}

      {!budgetFeatures[currentView === 'budget' ? 'budgetTracking' :
        currentView === 'rewards' ? 'rewardsSystem' :
          currentView === 'reports' ? 'reports' :
            currentView === 'referrals' ? 'referrals' : ''] &&
        currentView !== 'admin' && (
          <div className="p-6 max-w-4xl mx-auto">
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-8 text-center">
              <h2 className="text-xl font-semibold text-yellow-800 mb-2">Feature Disabled</h2>
              <p className="text-yellow-700">This feature has been temporarily disabled by the administrator.</p>
            </div>
          </div>
        )}

      {toast && (
        <div className={`fixed bottom-6 right-6 px-6 py-4 rounded-lg font-medium text-white shadow-lg z-50 ${
          toast.kind === 'success'
            ? 'bg-green-600'
            : toast.kind === 'warn'
            ? 'bg-yellow-600'
            : toast.kind === 'error'
            ? 'bg-red-600'
            : 'bg-purple-600'
        }`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
