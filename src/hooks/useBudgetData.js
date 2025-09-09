import { useState, useEffect, useCallback } from 'react';
import { categoriesApi, budgetPlansApi, transactionsApi, notificationsApi, transformers } from '../services/api';
import { showToast } from '../utils/notifications';
import { DEFAULT_USER_ID } from '../config/api';

export const useBudgetData = (userId = DEFAULT_USER_ID, setToast) => {
  const [categories, setCategories] = useState([]);
  const [budgets, setBudgets] = useState({});
  const [budgetPlans, setBudgetPlans] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Category ID mapping for quick lookup
  const [categoryMap, setCategoryMap] = useState({});

  // Load initial data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Load categories
      const categoriesData = await categoriesApi.getAll();
      console.log('Loaded categories from backend:', categoriesData);
      
      if (!categoriesData || categoriesData.length === 0) {
        throw new Error('No categories found. Please ensure categories are created in the database.');
      }
      
      const categoryNames = categoriesData.map(cat => cat.categoryName);
      setCategories(categoryNames);
      
      // Create category name to ID mapping
      const catMap = {};
      categoriesData.forEach(cat => {
        catMap[cat.categoryName] = cat.categoryId;
      });
      console.log('Category mapping:', catMap);
      setCategoryMap(catMap);

      // Load budget plans for user
      const budgetPlansData = await budgetPlansApi.getByUser(userId);
      const budgetsByCategory = {};
      budgetPlansData.forEach(budget => {
        const categoryName = categoriesData.find(cat => cat.categoryId === budget.categoryId)?.categoryName;
        if (categoryName) {
          budgetsByCategory[categoryName] = parseFloat(budget.budgetAmount);
        }
      });
      setBudgets(budgetsByCategory);
      setBudgetPlans(budgetPlansData);

      // Load transactions for user (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const transactionsData = await transactionsApi.getByUser(
        userId,
        thirtyDaysAgo.toISOString(),
        new Date().toISOString()
      );
      
      // Transform transactions to frontend format
      const transformedTransactions = transactionsData.map(txn => {
        const categoryName = categoriesData.find(cat => cat.categoryId === txn.categoryId)?.categoryName;
        if (!categoryName) {
          console.warn('Transaction without valid category:', txn);
          return null; // Skip transactions without valid categories
        }
        const transformed = transformers.transactionToFrontend(txn, categoryName);
        console.log('Transformed transaction:', transformed, 'Original:', txn);
        return transformed;
      }).filter(Boolean); // Remove null entries
      
      console.log('All transformed transactions:', transformedTransactions);
      setTransactions(transformedTransactions);

      // Load notifications for user (last 5)
      try {
        const notificationsData = await notificationsApi.getByUser(userId);
        console.log('Loaded notifications from backend:', notificationsData);
        
        // Sort by sent_at descending and take last 5
        const sortedNotifications = notificationsData
          .sort((a, b) => new Date(b.sentAt) - new Date(a.sentAt))
          .slice(0, 5);
        
        // Transform notifications to frontend format
        const transformedNotifications = sortedNotifications.map(notification => 
          transformers.notificationToFrontend(notification)
        );
        
        console.log('Transformed notifications:', transformedNotifications);
        setNotifications(transformedNotifications);
      } catch (notificationError) {
        console.error('Failed to load notifications:', notificationError);
        // Don't fail the entire data loading if notifications fail
        setNotifications([]);
      }
      
    } catch (err) {
      console.error('Failed to load budget data:', err);
      setError(err.message);
      showToast(setToast, 'Failed to load data from server', 'error');
    } finally {
      setLoading(false);
    }
  }, [userId, setToast]);

  // Create or update budget plan
  const updateBudget = useCallback(async (categoryName, amount) => {
    try {
      console.log('Updating budget for category:', categoryName, 'amount:', amount, 'userId:', userId);
      
      const categoryId = categoryMap[categoryName];
      if (!categoryId) {
        throw new Error(`Category ${categoryName} not found in categoryMap:`, categoryMap);
      }

      console.log('Found categoryId:', categoryId);

      // Check if budget plan already exists
      const existingBudgets = await budgetPlansApi.getByUser(userId, categoryId);
      console.log('Existing budgets found:', existingBudgets);
      
      if (existingBudgets.length > 0) {
        // Update existing budget
        const budgetId = existingBudgets[0].budgetId;
        const updateData = {
          userId: userId,
          categoryId: categoryId,
          budgetAmount: parseFloat(amount),
          periodType: 'MONTHLY',
        };
        
        console.log('Updating budget with ID:', budgetId, 'data:', updateData);
        await budgetPlansApi.update(budgetId, updateData);
        console.log('Budget update successful');
      } else {
        // Create new budget
        const createData = transformers.budgetToBackend(amount, userId, categoryId);
        console.log('Creating new budget with data:', createData);
        await budgetPlansApi.create(createData);
        console.log('Budget creation successful');
      }

      // Update local state
      setBudgets(prev => ({ ...prev, [categoryName]: parseFloat(amount) }));
      showToast(setToast, `Budget for ${categoryName} updated successfully`, 'success');
      
    } catch (err) {
      console.error('Failed to update budget - Full error:', err);
      console.error('Error message:', err.message);
      showToast(setToast, `Failed to update budget: ${err.message}`, 'error');
      throw err;
    }
  }, [categoryMap, userId, setToast]);

  // Add new transaction
  const addTransaction = useCallback(async (transactionData) => {
    try {
      console.log('Adding transaction:', transactionData);
      console.log('Category map:', categoryMap);
      
      const categoryId = categoryMap[transactionData.category];
      if (!categoryId) {
        console.error(`Category ${transactionData.category} not found in categoryMap:`, categoryMap);
        throw new Error(`Category ${transactionData.category} not found`);
      }

      // Transform and create transaction
      const backendTransaction = transformers.transactionToBackend(
        transactionData,
        userId,
        categoryId
      );
      
      console.log('Backend transaction payload:', backendTransaction);
      
      const createdTransaction = await transactionsApi.create(backendTransaction);
      console.log('Created transaction response:', createdTransaction);
      
      // Transform back to frontend format and add to local state
      const frontendTransaction = transformers.transactionToFrontend(
        createdTransaction,
        transactionData.category
      );
      
      console.log('Frontend transaction:', frontendTransaction);
      
      setTransactions(prev => {
        const updated = [frontendTransaction, ...prev];
        console.log('Updated transactions list:', updated);
        return updated;
      });
      showToast(setToast, 'Transaction added successfully', 'success');
      
      return frontendTransaction;
      
    } catch (err) {
      console.error('Failed to add transaction:', err);
      showToast(setToast, 'Failed to add transaction', 'error');
      throw err;
    }
  }, [categoryMap, userId, setToast]);

  // Remove transaction
  const removeTransaction = useCallback(async (transactionId) => {
    try {
      await transactionsApi.delete(transactionId);
      
      // Update local state
      setTransactions(prev => prev.filter(txn => txn.id !== transactionId));
      showToast(setToast, 'Transaction removed', 'info');
      
    } catch (err) {
      console.error('Failed to remove transaction:', err);
      showToast(setToast, 'Failed to remove transaction', 'error');
      throw err;
    }
  }, [setToast]);

  // Refresh data
  // Get budget ID for a category
  const getBudgetIdForCategory = useCallback((categoryName) => {
    const categoryId = categoryMap[categoryName];
    if (!categoryId) return null;
    
    const budgetPlan = budgetPlans.find(bp => bp.categoryId === categoryId);
    return budgetPlan ? budgetPlan.budgetId : null;
  }, [categoryMap, budgetPlans]);

  // Refresh notifications from database
  const refreshNotifications = useCallback(async () => {
    try {
      const notificationsData = await notificationsApi.getByUser(userId);
      console.log('Refreshed notifications from backend:', notificationsData);
      
      // Sort by sent_at descending and take last 5
      const sortedNotifications = notificationsData
        .sort((a, b) => new Date(b.sentAt) - new Date(a.sentAt))
        .slice(0, 5);
      
      // Transform notifications to frontend format
      const transformedNotifications = sortedNotifications.map(notification => 
        transformers.notificationToFrontend(notification)
      );
      
      setNotifications(transformedNotifications);
      return transformedNotifications;
    } catch (error) {
      console.error('Failed to refresh notifications:', error);
      return [];
    }
  }, [userId]);

  // Create notification in database
  const createNotification = useCallback(async (message, categoryName = null, notificationType = 'BUDGET_ALERT') => {
    try {
      // Get budget ID if category is provided
      const budgetId = categoryName ? getBudgetIdForCategory(categoryName) : null;
      
      const notificationData = transformers.notificationToBackend(
        message,
        userId,
        budgetId,
        notificationType
      );
      
      console.log('Creating notification with budget ID:', budgetId, 'for category:', categoryName);
      
      const createdNotification = await notificationsApi.create(notificationData);
      
      if (createdNotification === null) {
        console.log('Notification not created - disabled by admin settings');
        return null;
      }
      
      console.log('Notification saved to database:', createdNotification);
      
      // Refresh notifications list to include the new notification
      await refreshNotifications();
      
      return transformers.notificationToFrontend(createdNotification);
    } catch (error) {
      console.error('Failed to save notification to database:', error);
      // Don't show error toast to user as this is background functionality
      throw error;
    }
  }, [userId, getBudgetIdForCategory, refreshNotifications]);

  const refreshData = useCallback(() => {
    loadData();
  }, [loadData]);

  // Load data on mount
  useEffect(() => {
    loadData();
  }, [loadData]);

  return {
    categories,
    budgets,
    budgetPlans,
    transactions,
    notifications,
    loading,
    error,
    updateBudget,
    addTransaction,
    removeTransaction,
    createNotification,
    getBudgetIdForCategory,
    refreshNotifications,
    refreshData,
  };
};
