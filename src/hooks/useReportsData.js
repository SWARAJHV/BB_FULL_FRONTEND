import { useState, useEffect, useCallback } from 'react';
import { reportsApi } from '../services/api';
import { DEFAULT_USER_ID } from '../config/api';

export const useReportsData = (userId = DEFAULT_USER_ID, fromDate = null, toDate = null) => {
  const [spendingSummary, setSpendingSummary] = useState([]);
  const [monthlyTrends, setMonthlyTrends] = useState([]);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch spending summary
  const fetchSpendingSummary = useCallback(async () => {
    try {
      const data = await reportsApi.getSpendingSummary(userId, fromDate, toDate);
      // Transform backend data to match frontend expectations
      const transformedData = data.map(item => ({
        category: item.categoryName,
        spent: parseFloat(item.totalSpent || 0),
        budget: parseFloat(item.budgetAmount || 0),
        remaining: parseFloat(item.remainingBudget || 0),
        percentage: item.percentageUsed || 0,
        transactionCount: item.transactionCount || 0
      }));
      setSpendingSummary(transformedData);
    } catch (err) {
      console.error('Error fetching spending summary:', err);
      setError(err.message);
    }
  }, [userId, fromDate, toDate]);

  // Fetch monthly trends
  const fetchMonthlyTrends = useCallback(async () => {
    try {
      const data = await reportsApi.getMonthlyTrends(userId, 6);
      // Transform backend data to match chart expectations
      const transformedData = data.map(item => ({
        month: item.monthLabel || item.month,
        spent: parseFloat(item.totalSpent || 0),
        budget: parseFloat(item.totalBudget || 0),
        transactionCount: item.transactionCount || 0,
        averageTransaction: parseFloat(item.averageTransactionAmount || 0)
      }));
      setMonthlyTrends(transformedData);
    } catch (err) {
      console.error('Error fetching monthly trends:', err);
      setError(err.message);
    }
  }, [userId]);

  // Fetch category breakdown
  const fetchCategoryBreakdown = useCallback(async () => {
    try {
      const data = await reportsApi.getCategoryBreakdown(userId, fromDate, toDate);
      // Transform backend data for pie chart
      const transformedData = data.map(item => ({
        category: item.categoryName,
        spent: parseFloat(item.totalSpent || 0),
        percentage: item.percentage || 0,
        transactionCount: item.transactionCount || 0,
        averageTransaction: parseFloat(item.averageTransactionAmount || 0)
      }));
      setCategoryBreakdown(transformedData);
    } catch (err) {
      console.error('Error fetching category breakdown:', err);
      setError(err.message);
    }
  }, [userId, fromDate, toDate]);

  // Fetch insights
  const fetchInsights = useCallback(async () => {
    try {
      const data = await reportsApi.getInsights(userId, fromDate, toDate);
      setInsights({
        topSpendingCategory: data.topSpendingCategory,
        topSpendingAmount: parseFloat(data.topSpendingAmount || 0),
        categoriesWithinBudget: data.categoriesWithinBudget || 0,
        totalCategories: data.totalCategories || 0,
        totalSpent: parseFloat(data.totalSpent || 0),
        totalBudget: parseFloat(data.totalBudget || 0),
        totalSavings: parseFloat(data.totalSavings || 0),
        budgetUtilization: data.budgetUtilizationPercentage || 0,
        totalTransactions: data.totalTransactions || 0,
        averageTransaction: parseFloat(data.averageTransactionAmount || 0),
        spendingTrend: data.spendingTrend || 'STABLE'
      });
    } catch (err) {
      console.error('Error fetching insights:', err);
      setError(err.message);
    }
  }, [userId, fromDate, toDate]);

  // Fetch all reports data
  const fetchAllReportsData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      await Promise.all([
        fetchSpendingSummary(),
        fetchMonthlyTrends(),
        fetchCategoryBreakdown(),
        fetchInsights()
      ]);
    } catch (err) {
      console.error('Error fetching reports data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [fetchSpendingSummary, fetchMonthlyTrends, fetchCategoryBreakdown, fetchInsights]);

  // Initial data fetch
  useEffect(() => {
    fetchAllReportsData();
  }, [fetchAllReportsData]);

  return {
    // Data
    spendingSummary,
    monthlyTrends,
    categoryBreakdown,
    insights,
    loading,
    error,
    
    // Actions
    refreshData: fetchAllReportsData,
    refreshSpendingSummary: fetchSpendingSummary,
    refreshMonthlyTrends: fetchMonthlyTrends,
    refreshCategoryBreakdown: fetchCategoryBreakdown,
    refreshInsights: fetchInsights,
  };
};


