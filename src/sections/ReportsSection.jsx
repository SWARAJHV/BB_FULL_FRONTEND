import React from 'react';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { TrendingUp, Target, Loader2 } from 'lucide-react';

import { useReportsData } from '../hooks/useReportsData';
import { DEFAULT_USER_ID } from '../config/api';

export default function ReportsSection({ userId = DEFAULT_USER_ID }) {
  const {
    spendingSummary,
    monthlyTrends,
    categoryBreakdown,
    insights,
    loading,
    error
  } = useReportsData(userId);

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#0088fe', '#00c49f', '#ffbb28'];

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
          <span className="ml-2 text-gray-600">Loading reports...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">Error loading reports: {error}</p>
        </div>
      </div>
    );
  }

  const topSpendingCategory = spendingSummary.length > 0 
    ? [...spendingSummary].sort((a, b) => b.spent - a.spent)[0]
    : null;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Spending Reports</h2>
        <p className="text-gray-600">Insights into your spending behavior and patterns</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Bar  Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Category Spending vs Budget</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={spendingSummary}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip formatter={(value) => [`₹${value}`, '']} />
              <Bar dataKey="budget" fill="#e5e7eb" name="Budget" />
              <Bar dataKey="spent" fill="#8b5cf6" name="Spent" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Line Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Monthly Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => [`₹${value}`, '']} />
              <Line type="monotone" dataKey="spent" stroke="#8b5cf6" strokeWidth={3} name="Spent" />
              <Line
                type="monotone"
                dataKey="budget"
                stroke="#10b981"
                strokeWidth={2}
                strokeDasharray="5 5"
                name="Budget"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* <div className="grid grid-cols-1 lg:grid-cols-3 gap-6"> */}
      <div className="grid grid-cols-2 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Spending Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={categoryBreakdown}
                cx="50%"
                cy="50%"
                outerRadius={80}
                fill="#8884d8"
                dataKey="spent"
                label={({ category, value }) => `${category}: ₹${value}`}
              >
                {categoryBreakdown.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`₹${value}`, 'Spent']} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Key Insights */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Key Insights</h3>
          <div className="space-y-4">
            {/* Top Spending Category */}
            {topSpendingCategory && (
              <div className="p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
                <div className="flex items-center">
                  <TrendingUp className="w-5 h-5 text-blue-600 mr-2" />
                  <h4 className="font-semibold text-blue-800">Top Spending Category</h4>
                </div>
                <p className="text-blue-700 mt-1">
                  {topSpendingCategory.category} - ₹{topSpendingCategory.spent}
                </p>
              </div>
            )}

            {/* Budget Performance */}
            {insights && (
              <div className="p-4 bg-green-50 border-l-4 border-green-500 rounded">
                <div className="flex items-center">
                  <Target className="w-5 h-5 text-green-600 mr-2" />
                  <h4 className="font-semibold text-green-800">Budget Performance</h4>
                </div>
                <p className="text-green-700 mt-1">
                  {insights.categoriesWithinBudget} out of {insights.totalCategories} categories within budget
                </p>
              </div>
            )}


          </div>
        </div>
      </div>
    </div>
  );
}
