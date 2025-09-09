// API Configuration
export const API_CONFIG = {
  BASE_URL: 'http://localhost:8080/apicc',
  TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
};

// Default user ID for development/testing
export const DEFAULT_USER_ID = 'U018';

// API endpoints
export const ENDPOINTS = {
  CATEGORIES: '/categories',
  BUDGET_PLANS: '/budget-plans',
  TRANSACTIONS: '/transactionscc',
  USERS: '/users',
  FINANCIAL_GOALS: '/financial-goals',
  FINANCIAL_ACTIVITIES: '/financial-activities',
  NOTIFICATIONS: '/notifications',
  REWARDS: '/rewards',
  REWARD_CATALOG: '/reward-catalogCC',
  REDEMPTIONS: '/redemptionsCC',
  POINTS_HISTORY: '/points-history',
  REPORTS: '/reports',
  REFERRALS: '/referrals',
};

// Transaction types
export const TRANSACTION_TYPES = {
  EXPENSE: 'EXPENSE',
  INCOME: 'INCOME',
  TRANSFER: 'TRANSFER',
};

// Transaction statuses
export const TRANSACTION_STATUSES = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
};

// Transaction channels
export const TRANSACTION_CHANNELS = {
  WEB: 'WEB',
  MOBILE: 'MOBILE',
  ATM: 'ATM',
  BRANCH: 'BRANCH',
  UPI: 'UPI',
};

// Budget period types
export const PERIOD_TYPES = {
  ONE_TIME: 'ONE_TIME',
  DAILY: 'DAILY',
  WEEKLY: 'WEEKLY',
  MONTHLY: 'MONTHLY',
  YEARLY: 'YEARLY',
};
