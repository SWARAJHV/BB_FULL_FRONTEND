// API service layer for BudgetBounty backend integration
import { API_CONFIG, TRANSACTION_TYPES, TRANSACTION_STATUSES, TRANSACTION_CHANNELS, PERIOD_TYPES, ENDPOINTS } from '../config/api';

const API_BASE_URL = API_CONFIG.BASE_URL;

// Helper function to handle API responses
const handleResponse = async (response) => {
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API Error: ${response.status} - ${errorText}`);
  }
  
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return await response.json();
  }
  return null;
};

// Helper function to make API requests
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    return await handleResponse(response);
  } catch (error) {
    console.error(`API request failed: ${endpoint}`, error);
    throw error;
  }
};

// Categories API
export const categoriesApi = {
  // Get all categories
  getAll: () => apiRequest('/categories'),
  
  // Get category by ID
  getById: (id) => apiRequest(`/categories/${id}`),
  
  // Create new category
  create: (categoryData) => apiRequest('/categories', {
    method: 'POST',
    body: JSON.stringify(categoryData),
  }),
  
  // Update category
  update: (id, categoryData) => apiRequest(`/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(categoryData),
  }),
  
  // Delete category
  delete: (id) => apiRequest(`/categories/${id}`, {
    method: 'DELETE',
  }),
};

// Budget Plans API
export const budgetPlansApi = {
  // Get all budget plans for a user
  getByUser: (userId, categoryId = null) => {
    const params = new URLSearchParams({ userId });
    if (categoryId) params.append('categoryId', categoryId);
    return apiRequest(`/budget-plans?${params.toString()}`);
  },
  
  // Get budget plan by ID
  getById: (id) => apiRequest(`/budget-plans/${id}`),
  
  // Create new budget plan
  create: (budgetData) => apiRequest('/budget-plans', {
    method: 'POST',
    body: JSON.stringify(budgetData),
  }),
  
  // Update budget plan
  update: (id, budgetData) => apiRequest(`/budget-plans/${id}`, {
    method: 'PUT',
    body: JSON.stringify(budgetData),
  }),
  
  // Delete budget plan
  delete: (id) => apiRequest(`/budget-plans/${id}`, {
    method: 'DELETE',
  }),
};

// Transactions API
export const transactionsApi = {
  // Get transactions for a user with optional date range
  getByUser: (userId, fromDate = null, toDate = null) => {
    const params = new URLSearchParams({ userId });
    if (fromDate) params.append('from', fromDate);
    if (toDate) params.append('to', toDate);
    return apiRequest(`/transactionscc?${params.toString()}`);
  },
  
  // Get transaction by ID
  getById: (id) => apiRequest(`/transactionscc/${id}`),
  
  // Create new transaction
  create: (transactionData) => apiRequest('/transactionscc', {
    method: 'POST',
    body: JSON.stringify(transactionData),
  }),
  
  // Update transaction
  update: (id, transactionData) => apiRequest(`/transactionscc/${id}`, {
    method: 'PUT',
    body: JSON.stringify(transactionData),
  }),
  
  // Delete transaction
  delete: (id) => apiRequest(`/transactionscc/${id}`, {
    method: 'DELETE',
  }),
};

// Users API (basic operations)
export const usersApi = {
  // Get user by ID
  getById: (id) => apiRequest(`/users/${id}`),
  
  // Get all users
  getAll: () => apiRequest('/users'),
  
  // Update user points
  updatePoints: (id, points) => apiRequest(`/users/${id}/points`, {
    method: 'PATCH',
    body: JSON.stringify({ points }),
  }),
};

// Reward Catalog API
export const rewardCatalogApi = {
  // Get all active reward catalog items
  getAll: (active = true) => {
    const params = new URLSearchParams();
    if (active !== null) params.append('active', active);
    return apiRequest(`${ENDPOINTS.REWARD_CATALOG}?${params.toString()}`);
  },
  
  // Get reward catalog item by ID
  getById: (id) => apiRequest(`${ENDPOINTS.REWARD_CATALOG}/${id}`),
  
  // Create new reward catalog item (admin only)
  create: (catalogData) => apiRequest(ENDPOINTS.REWARD_CATALOG, {
    method: 'POST',
    body: JSON.stringify(catalogData),
  }),
  
  // Update reward catalog item (admin only)
  update: (id, catalogData) => apiRequest(`${ENDPOINTS.REWARD_CATALOG}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(catalogData),
  }),
  
  // Delete reward catalog item (admin only)
  delete: (id) => apiRequest(`${ENDPOINTS.REWARD_CATALOG}/${id}`, {
    method: 'DELETE',
  }),
};

// Redemptions API
export const redemptionsApi = {
  // Create a new redemption (redeem points for reward)
  create: (redemptionData) => apiRequest(ENDPOINTS.REDEMPTIONS, {
    method: 'POST',
    body: JSON.stringify(redemptionData),
  }),
  
  // Redeem a reward (simplified endpoint)
  redeemReward: (redemptionData) => apiRequest(`${ENDPOINTS.REDEMPTIONS}/redeem`, {
    method: 'POST',
    body: JSON.stringify(redemptionData),
  }),
  
  // Get redemptions for a user
  getByUser: (userId) => {
    const params = new URLSearchParams({ userId });
    return apiRequest(`${ENDPOINTS.REDEMPTIONS}?${params.toString()}`);
  },
  
  // Get redemption by ID
  getById: (id) => apiRequest(`${ENDPOINTS.REDEMPTIONS}/${id}`),
  
  // Get all redemptions (admin only)
  getAll: () => apiRequest(ENDPOINTS.REDEMPTIONS),
};

// Rewards API (earned points/rewards)
export const rewardsApi = {
  // Get rewards for a user
  getByUser: (userId) => {
    const params = new URLSearchParams({ userId });
    return apiRequest(`${ENDPOINTS.REWARDS}?${params.toString()}`);
  },
  
  // Create new reward (award points)
  create: (rewardData) => apiRequest(ENDPOINTS.REWARDS, {
    method: 'POST',
    body: JSON.stringify(rewardData),
  }),
  
  // Get reward by ID
  getById: (id) => apiRequest(`${ENDPOINTS.REWARDS}/${id}`),
  
  // Get all rewards (admin only)
  getAll: () => apiRequest(ENDPOINTS.REWARDS),
};

// Notifications API
export const notificationsApi = {
  // Get notifications for a user
  getByUser: (userId) => {
    const params = new URLSearchParams({ userId });
    return apiRequest(`/notifications?${params.toString()}`);
  },
  
  // Get all notifications (admin only)
  getAll: () => apiRequest('/notifications'),
  
  // Get notification by ID
  getById: (id) => apiRequest(`/notifications/${id}`),
  
  // Create new notification
  create: (notificationData) => apiRequest('/notifications', {
    method: 'POST',
    body: JSON.stringify(notificationData),
  }),
  
  // Update notification
  update: (id, notificationData) => apiRequest(`/notifications/${id}`, {
    method: 'PUT',
    body: JSON.stringify(notificationData),
  }),
  
  // Delete notification
  delete: (id) => apiRequest(`/notifications/${id}`, {
    method: 'DELETE',
  }),
};

// Utility functions for data transformation
export const transformers = {
  // Transform frontend transaction to backend format
  transactionToBackend: (frontendTransaction, userId, categoryId) => ({
    userId,
    categoryId,
    recipientId: frontendTransaction.label || 'Manual Entry',
    amount: parseFloat(frontendTransaction.amount),
    txnType: TRANSACTION_TYPES.EXPENSE,
    txnStatus: TRANSACTION_STATUSES.COMPLETED,
    txnDate: new Date(frontendTransaction.date || new Date()).toISOString(),
    txnChannel: TRANSACTION_CHANNELS.WEB,
    merchantName: frontendTransaction.label,
    description: frontendTransaction.label,
    rewardsEarned: 0,
  }),
  
  // Transform backend transaction to frontend format
  transactionToFrontend: (backendTransaction, categoryName) => ({
    id: backendTransaction.txnId,
    category: categoryName,
    label: backendTransaction.merchantName || backendTransaction.description,
    amount: parseFloat(backendTransaction.amount),
    date: new Date(backendTransaction.txnDate).toISOString().slice(0, 10),
    rewardsEarned: backendTransaction.rewardsEarned || 0,
  }),
  
  // Transform frontend budget to backend format
  budgetToBackend: (amount, userId, categoryId) => ({
    userId,
    categoryId,
    budgetAmount: parseFloat(amount),
    periodType: PERIOD_TYPES.MONTHLY,
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().slice(0, 10),
  }),
  
  // Transform backend budget to frontend format
  budgetToFrontend: (backendBudget) => ({
    id: backendBudget.budgetId,
    categoryId: backendBudget.categoryId,
    amount: parseFloat(backendBudget.budgetAmount),
    periodType: backendBudget.periodType,
    startDate: backendBudget.startDate,
    endDate: backendBudget.endDate,
  }),
  
  // Transform backend reward catalog to frontend format
  rewardCatalogToFrontend: (backendCatalogItem) => ({
    id: backendCatalogItem.catalogItemId,
    title: backendCatalogItem.name,
    description: backendCatalogItem.configuration || `${backendCatalogItem.rewardType} reward`,
    points: backendCatalogItem.pointsRequired,
    type: backendCatalogItem.rewardType?.toLowerCase() || 'gift_card',
    enabled: backendCatalogItem.active,
    validityDuration: backendCatalogItem.validityDuration,
    partnerId: backendCatalogItem.partnerId,
    programId: backendCatalogItem.programId,
  }),
  
  // Transform frontend reward catalog to backend format
  rewardCatalogToBackend: (frontendReward) => ({
    name: frontendReward.title,
    rewardType: frontendReward.type?.toUpperCase() || 'GIFT_CARD',
    pointsRequired: parseInt(frontendReward.points),
    configuration: frontendReward.description,
    active: frontendReward.enabled !== false,
    validityDuration: frontendReward.validityDuration || 365,
    partnerId: frontendReward.partnerId || null,
    programId: frontendReward.programId || null,
  }),
  
  // Transform redemption request to backend format
  redemptionToBackend: (userId, catalogItemId, pointsRedeemed) => ({
    userId,
    catalogItemId,
    pointsRedeemed: parseInt(pointsRedeemed),
    redemptionValue: null, // Will be calculated by backend
    status: 'PENDING',
    redeemedAt: new Date().toISOString(),
    expiryDate: null, // Will be calculated by backend
    fulfillmentDetails: null,
    failureReason: null,
  }),
  
  // Transform notification data to backend format
  notificationToBackend: (message, userId, budgetId = null, notificationType = 'BUDGET_ALERT') => ({
    userId,
    budgetId,
    notificationType,
    message,
    sentAt: new Date().toISOString(),
  }),
  
  // Transform backend notification to frontend format
  notificationToFrontend: (backendNotification) => ({
    id: backendNotification.notificationId,
    type: backendNotification.notificationType,
    message: backendNotification.message,
    date: backendNotification.sentAt,
    userId: backendNotification.userId,
    budgetId: backendNotification.budgetId,
  }),
};

// Reports API
export const reportsApi = {
  // Get spending summary by category
  getSpendingSummary: (userId, fromDate = null, toDate = null) => {
    const params = new URLSearchParams({ userId });
    if (fromDate) params.append('from', fromDate);
    if (toDate) params.append('to', toDate);
    return apiRequest(`${ENDPOINTS.REPORTS}/spending-summary?${params.toString()}`);
  },

  // Get monthly spending trends
  getMonthlyTrends: (userId, months = 6) => {
    const params = new URLSearchParams({ userId, months: months.toString() });
    return apiRequest(`${ENDPOINTS.REPORTS}/monthly-trends?${params.toString()}`);
  },

  // Get category breakdown for pie chart
  getCategoryBreakdown: (userId, fromDate = null, toDate = null) => {
    const params = new URLSearchParams({ userId });
    if (fromDate) params.append('from', fromDate);
    if (toDate) params.append('to', toDate);
    return apiRequest(`${ENDPOINTS.REPORTS}/category-breakdown?${params.toString()}`);
  },

  // Get insights and key metrics
  getInsights: (userId, fromDate = null, toDate = null) => {
    const params = new URLSearchParams({ userId });
    if (fromDate) params.append('from', fromDate);
    if (toDate) params.append('to', toDate);
    return apiRequest(`${ENDPOINTS.REPORTS}/insights?${params.toString()}`);
  },
};

// Referrals API
export const referralsApi = {
  // Get referrals for a user
  getByUser: (userId) => {
    const params = new URLSearchParams({ referrerUserId: userId });
    return apiRequest(`${ENDPOINTS.REFERRALS}?${params.toString()}`);
  },
  
  // Create a new referral
  create: (referralData) => apiRequest(ENDPOINTS.REFERRALS, {
    method: 'POST',
    body: JSON.stringify(referralData),
  }),
  
  // Claim a referral code
  claimReferral: (claimData) => apiRequest(`${ENDPOINTS.REFERRALS}/claim`, {
    method: 'POST',
    body: JSON.stringify(claimData),
  }),
  
  // Get referral by ID
  getById: (id) => apiRequest(`${ENDPOINTS.REFERRALS}/${id}`),
  
  // Get all referrals (admin only)
  getAll: () => apiRequest(ENDPOINTS.REFERRALS),
};

// Admin Notification Settings API
export const adminNotificationSettingsApi = {
  // Get admin notification settings
  get: () => apiRequest('/admin/notification-settings'),
  
  // Update admin notification settings
  update: (settings) => apiRequest('/admin/notification-settings', {
    method: 'PUT',
    body: JSON.stringify(settings),
  }),
};

// Admin API for user management
export const adminApi = {
  // Get all users with their spending and rewards data
  getAllUsersWithData: async () => {
    try {
      const [users, categories] = await Promise.all([
        usersApi.getAll(),
        categoriesApi.getAll()
      ]);
      
      // Create a map of categoryId to category name for quick lookup
      const categoryMap = {};
      categories.forEach(cat => {
        categoryMap[cat.categoryId] = cat.categoryName || cat.name;
      });
      
      const usersWithData = await Promise.all(
        users.map(async (user) => {
          try {
            // Get user's transactions
            const transactions = await transactionsApi.getByUser(user.userId);
            
            // Get user's budget plans
            const budgetPlans = await budgetPlansApi.getByUser(user.userId);
            
            // Get user's rewards
            const rewards = await rewardsApi.getByUser(user.userId);
            
            // Get user's redemptions
            const redemptions = await redemptionsApi.getByUser(user.userId);
            
            // Calculate spending by category using categoryId from transactions
            const spendingByCategory = {};
            const spendingByCategoryId = {};
            const totalSpent = transactions.reduce((sum, transaction) => {
              const categoryId = transaction.categoryId;
              const categoryName = categoryMap[categoryId] || 'Uncategorized';
              const amount = parseFloat(transaction.amount || 0);
              
              spendingByCategory[categoryName] = (spendingByCategory[categoryName] || 0) + amount;
              spendingByCategoryId[categoryId] = (spendingByCategoryId[categoryId] || 0) + amount;
              
              return sum + amount;
            }, 0);
            
            // Calculate total saved (this would be based on staying within budget)
            let totalSaved = 0;
            budgetPlans.forEach(budget => {
              const categoryName = categoryMap[budget.categoryId] || 'Uncategorized';
              const spent = spendingByCategory[categoryName] || 0;
              if (spent < budget.budgetAmount) {
                totalSaved += (budget.budgetAmount - spent);
              }
            });
            
            // Calculate current points from rewards table (sum of all rewards)
            const currentPoints = rewards.reduce((sum, reward) => {
              return sum + (parseFloat(reward.points) || 0);
            }, 0);
            
            return {
              ...user,
              transactions,
              budgetPlans,
              rewards,
              redemptions,
              spendingByCategory,
              spendingByCategoryId,
              totalSpent,
              totalSaved,
              points: currentPoints, // Use calculated points from rewards table
            };
          } catch (error) {
            console.error(`Error fetching data for user ${user.userId}:`, error);
            return {
              ...user,
              transactions: [],
              budgetPlans: [],
              rewards: [],
              redemptions: [],
              spendingByCategory: {},
              spendingByCategoryId: {},
              totalSpent: 0,
              totalSaved: 0,
              points: 0, // No rewards data available, so 0 points
            };
          }
        })
      );
      return usersWithData;
    } catch (error) {
      console.error('Error fetching users with data:', error);
      throw error;
    }
  },

  // Get spending summary for all users
  getSpendingSummaryForAllUsers: async () => {
    try {
      const users = await usersApi.getAll();
      const summaries = await Promise.all(
        users.map(async (user) => {
          try {
            const summary = await reportsApi.getSpendingSummary(user.userId);
            return {
              userId: user.userId,
              userName: user.name,
              userEmail: user.email,
              summary
            };
          } catch (error) {
            console.error(`Error fetching spending summary for user ${user.userId}:`, error);
            return {
              userId: user.userId,
              userName: user.name,
              userEmail: user.email,
              summary: []
            };
          }
        })
      );
      return summaries;
    } catch (error) {
      console.error('Error fetching spending summaries:', error);
      throw error;
    }
  },

  // Get user details with comprehensive data
  getUserDetails: async (userId) => {
    try {
      const [user, transactions, budgetPlans, rewards, redemptions, spendingSummary] = await Promise.all([
        usersApi.getById(userId),
        transactionsApi.getByUser(userId),
        budgetPlansApi.getByUser(userId),
        rewardsApi.getByUser(userId),
        redemptionsApi.getByUser(userId),
        reportsApi.getSpendingSummary(userId)
      ]);

      return {
        user,
        transactions,
        budgetPlans,
        rewards,
        redemptions,
        spendingSummary
      };
    } catch (error) {
      console.error(`Error fetching user details for ${userId}:`, error);
      throw error;
    }
  },

  // Get rewards verification data
  getRewardsVerification: () => apiRequest('/data-verification/rewards-summary'),

  // Get user rewards details
  getUserRewardsDetails: (userId) => apiRequest(`/data-verification/user-rewards/${userId}`),
};

// Error handling utilities
export const apiErrors = {
  isNetworkError: (error) => error.message.includes('fetch'),
  isValidationError: (error) => error.message.includes('400'),
  isNotFoundError: (error) => error.message.includes('404'),
  isServerError: (error) => error.message.includes('500'),
};
