import React, { useMemo, useEffect, useState, useCallback } from "react";
import { showToast } from "../utils/notifications";
import { useBudgetData } from "../hooks/useBudgetData";
import { DEFAULT_USER_ID } from "../config/api";

export default function BudgetTracker({
  selectedCategory = "",
  setSelectedCategory,
  form = {},
  setForm,
  user = {},
  setToast,
  budgetLimits = {}
}) {
  // Use the custom hook for backend integration
  const {
    categories,
    budgets,
    transactions,
    notifications: dbNotifications,
    loading,
    error,
    updateBudget,
    addTransaction,
    removeTransaction,
    createNotification,
    refreshNotifications,
    refreshData,
  } = useBudgetData(user.id || DEFAULT_USER_ID, setToast);

  // Local state for UI
  const [isUpdatingBudget, setIsUpdatingBudget] = useState(false);
  const [tempBudgetValue, setTempBudgetValue] = useState(0);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const budget = budgets[selectedCategory] || 0;

  const transactionsForCategory = useMemo(() => {
    return transactions.filter(t => t.category === selectedCategory);
  }, [transactions, selectedCategory]);

  const totalSpent = useMemo(
    () => transactionsForCategory.reduce((s, t) => s + Number(t.amount || 0), 0),
    [transactionsForCategory]
  );

  const progressPct = Math.min(
    100,
    Math.round((totalSpent / Math.max(1, Number(budget))) * 100)
  );

  // Set default selected category when categories are loaded
  useEffect(() => {
    if (categories.length > 0 && !selectedCategory) {
      setSelectedCategory(categories[0]);
    }
  }, [categories, selectedCategory, setSelectedCategory]);

  // Sync temporary budget value when category or budget changes
  useEffect(() => {
    const maxLimit = budgetLimits[selectedCategory] || 10000;
    const safeBudget = Math.min(budget, maxLimit);
    setTempBudgetValue(safeBudget);
    setHasUnsavedChanges(false);
  }, [budget, selectedCategory, budgetLimits]);

  // Helper function to check if budget is exceeded and send notification
  const checkAndNotifyBudgetExceeded = useCallback((newTotalSpent, categoryName, currentBudget, transactionAmount) => {
    if (newTotalSpent > currentBudget && currentBudget > 0) {
      const overageAmount = (newTotalSpent - currentBudget).toFixed(2);
      const timestamp = new Date().toLocaleTimeString();
      
      // Create unique notification message with transaction details
      const msg = `Budget Alert: Added ₹${transactionAmount} to ${categoryName}. Now over budget by ₹${overageAmount} (${timestamp})`;
      
      // Always create notification (no duplicate check since user wants notification every time)
      // Show toast notification immediately
      showToast(setToast, `You've gone over your ${categoryName} budget by ₹${overageAmount}`, "warn");
      
      // Save notification to database with category name to get budget ID
      // This will also refresh the notifications list
      createNotification(msg, categoryName, 'BUDGET_ALERT').catch(error => {
        console.error('Failed to save budget notification to database:', error);
      });
    }
  }, [setToast, createNotification]);

  async function handleAddTransaction(e) {
    e.preventDefault();
    const amt = Number(form.amount);
    if (!form.label || !amt || amt <= 0) {
      showToast(setToast, "Enter valid label and amount", "error");
      return;
    }
    
    try {
      // Check if we were within budget before adding this transaction
      const wasWithinBudget = totalSpent <= budget;
      const newTotalSpent = totalSpent + amt;
      
      const transactionData = {
        category: selectedCategory,
        label: form.label,
        amount: Math.round(amt * 100) / 100,
        date: new Date().toISOString().slice(0, 10)
      };
      
      await addTransaction(transactionData);
      setForm({ amount: "", label: "" });
      
      // Send notification every time we exceed budget (regardless of previous state)
      if (newTotalSpent > budget && budget > 0) {
        checkAndNotifyBudgetExceeded(newTotalSpent, selectedCategory, budget, amt);
      }
    } catch (error) {
      // Error handling is done in the hook
      console.error('Failed to add transaction:', error);
    }
  }

  async function handleRemoveTransaction(id) {
    try {
      await removeTransaction(id);
    } catch (error) {
      // Error handling is done in the hook
      console.error('Failed to remove transaction:', error);
    }
  }

  // Calculate suggested budget as 80% of max budget limit
  const suggestion = useMemo(() => {
    const maxLimit = budgetLimits[selectedCategory] || 10000;
    return Math.round(maxLimit * 0.8);
  }, [budgetLimits, selectedCategory]);
  const reward =
    totalSpent <= budget
      ? {
        eligible: true,
        points: Math.round(((budget - totalSpent) / budget) * 100),
        message: `You earned ${Math.round(
          ((budget - totalSpent) / budget) * 100
        )} points!`
      }
      : { eligible: false, points: 0, message: "No reward — you went over budget." };

  // Handle slider change (temporary update)
  function handleSliderChange(newAmount) {
    setTempBudgetValue(newAmount);
    setHasUnsavedChanges(newAmount !== budget);
  }

  // Handle budget save to database
  async function handleSaveBudget() {
    const maxLimit = budgetLimits[selectedCategory] || 10000;
    
    if (tempBudgetValue > maxLimit) {
      showToast(setToast, `Budget cannot exceed the maximum limit of ₹${maxLimit} set by admin`, "error");
      return;
    }
    
    try {
      setIsUpdatingBudget(true);
      await updateBudget(selectedCategory, tempBudgetValue);
      setHasUnsavedChanges(false);
      showToast(setToast, `Budget updated to ₹${tempBudgetValue} for ${selectedCategory}`, "success");
    } catch (error) {
      console.error('Failed to update budget:', error);
      showToast(setToast, "Failed to update budget. Please try again.", "error");
    } finally {
      setIsUpdatingBudget(false);
    }
  }

  // Handle applying suggestion (immediate save)
  async function handleApplySuggestion(suggestionAmount) {
    try {
      setIsUpdatingBudget(true);
      await updateBudget(selectedCategory, suggestionAmount);
      setTempBudgetValue(suggestionAmount);
      setHasUnsavedChanges(false);
      showToast(setToast, `Suggested budget of ₹${suggestionAmount} applied for ${selectedCategory}`, "success");
    } catch (error) {
      console.error('Failed to update budget:', error);
      showToast(setToast, "Failed to apply suggested budget. Please try again.", "error");
    } finally {
      setIsUpdatingBudget(false);
    }
  }

  // Show loading state
  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Data</h3>
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={refreshData}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left column */}
      <div className="lg:col-span-2 space-y-6">
        {/* Category Selection */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Select Category</h3>
          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map(c => (
              <button
                key={c}
                onClick={() => setSelectedCategory(c)}
                className={`px-4 py-2 rounded-full text-sm font-medium ${c === selectedCategory
                  ? "bg-purple-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Budget Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Suggested Budget
              </label>
              <div className="text-2xl font-bold">₹{suggestion}</div>
              <p className="text-sm text-gray-500">80% of max limit (₹{budgetLimits[selectedCategory] || 10000})</p>
              <button
                onClick={() => handleApplySuggestion(suggestion)}
                disabled={isUpdatingBudget}
                className="mt-2 text-purple-600 hover:text-purple-800 text-sm font-medium disabled:opacity-50"
              >
                {isUpdatingBudget ? 'Applying...' : 'Apply Suggestion'}
              </button>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                Set Monthly Budget (₹)
              </label>
              <input
                type="range"
                min="100"
                max={budgetLimits[selectedCategory] || 10000}
                step="10"
                value={tempBudgetValue}
                onChange={(e) => handleSliderChange(Number(e.target.value))}
                className="w-full"
              />
              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold">
                  ₹{tempBudgetValue}
                  {hasUnsavedChanges && (
                    <span className="text-sm text-orange-600 ml-2">(unsaved)</span>
                  )}
                </div>
                <button
                  onClick={handleSaveBudget}
                  disabled={!hasUnsavedChanges || isUpdatingBudget}
                  className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                    hasUnsavedChanges && !isUpdatingBudget
                      ? 'bg-purple-600 text-white hover:bg-purple-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {isUpdatingBudget ? 'Saving...' : 'Set Limit'}
                </button>
              </div>
              <div className="flex justify-between text-sm text-gray-500 mt-1">
                <span>₹100</span>
                <span>Max: ₹{budgetLimits[selectedCategory] || 10000}</span>
              </div>
              {hasUnsavedChanges && (
                <p className="text-sm text-orange-600">
                  You have unsaved changes. Click "Set Limit" to save.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between mb-2">
            <span className="font-medium">Spent: ₹{totalSpent}</span>
            <span className="font-medium">Budget: ₹{budget}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div
              className={`h-4 rounded-full ${progressPct < 75
                ? "bg-green-500"
                : progressPct < 100
                  ? "bg-yellow-500"
                  : "bg-red-500"
                }`}
              style={{ width: `${progressPct}%` }}
            ></div>
          </div>
          <div className="mt-2 text-right text-sm font-medium">
            {progressPct}% used
          </div>
        </div>

        {/* Transactions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Add Expense</h3>
          <form onSubmit={handleAddTransaction} className="space-y-4">
            <div>
              <input
                type="text"
                placeholder="Label"
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              />
            </div>
            <div>
              <input
                type="number"
                placeholder="Amount ₹"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setForm({ label: "", amount: "" })}
                className="px-4 py-2 border rounded-lg hover:bg-gray-100"
              >
                Clear
              </button>
            </div>
          </form>

          <h3 className="text-lg font-semibold mt-6 mb-4">Recent Transactions</h3>
          {transactionsForCategory.length === 0 ? (
            <p className="text-gray-500">No transactions yet</p>
          ) : (
            <ul className="divide-y">
              {transactionsForCategory.map((t) => (
                <li key={t.id} className="py-3 flex justify-between">
                  <div>
                    <div className="font-medium">{t.label}</div>
                    <div className="text-sm text-gray-500">{t.date}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">₹{t.amount}</span>
                    <button
                      onClick={() => handleRemoveTransaction(t.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Right Column */}
      <div className="space-y-6">
        {/* Overview */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Overview</h3>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="text-sm text-gray-600">Budget</div>
              <div className="font-bold">₹{budget}</div>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <div className="text-sm text-gray-600">Spent</div>
              <div className="font-bold">₹{totalSpent}</div>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <div className="text-sm text-gray-600">Remaining</div>
              <div className="font-bold">₹{budget - totalSpent}</div>
            </div>
            <div className="p-3 bg-yellow-50 rounded-lg">
              <div className="text-sm text-gray-600">Progress</div>
              <div className="font-bold">{progressPct}%</div>
            </div>
          </div>

          <div
            className={`p-4 rounded-lg ${reward.eligible
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
              }`}
          >
            <h4 className="font-bold mb-1">
              {reward.eligible ? "Reward Earned 🎉" : "No Reward Yet"}
            </h4>
            <p>{reward.message}</p>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Recent Notifications</h3>
            <button
              onClick={refreshNotifications}
              className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
              title="Refresh notifications"
            >
              🔄 Refresh
            </button>
          </div>
          {dbNotifications.length === 0 ? (
            <p className="text-gray-500">No notifications</p>
          ) : (
            <div className="space-y-3">
              {dbNotifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-3 border-l-4 rounded ${
                    n.type === 'BUDGET_ALERT' 
                      ? 'bg-red-50 border-red-500' 
                      : n.type === 'BUDGET_WARNING'
                      ? 'bg-yellow-50 border-yellow-500'
                      : 'bg-blue-50 border-blue-500'
                  }`}
                >
                  <div className="text-sm font-medium">{n.message}</div>
                  <div className="text-xs text-gray-500 mt-1 flex justify-between">
                    <span>{new Date(n.date).toLocaleString()}</span>
                    <span className="capitalize">{n.type?.replace('_', ' ').toLowerCase()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
