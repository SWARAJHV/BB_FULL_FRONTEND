// import React, { useState, useEffect } from "react";
// import {
//   Users,
//   Bell,
//   ToggleLeft,
//   ToggleRight,
//   Plus,
//   Trash2,
//   Loader,
//   AlertCircle,
//   Check,
// } from "lucide-react";
// import { showToast } from "../utils/notifications";
// import { notificationsApi, adminNotificationSettingsApi } from "../services/api";
// import Features from "./componentsAdminSection/Features";
// import Rewards from "./componentsAdminSection/Rewards";
// import { adminApi, categoriesApi } from "../services/api";

// export default function AdminSection({
//   categories,
//   setCategories,
//   budgetLimits,
//   setBudgetLimits,
//   categoryRewards,
//   setCategoryRewards,
//   allUsers,
//   availableRewards,
//   setAvailableRewards,
//   budgetFeatures,
//   setBudgetFeatures,
//   notificationHistory,
//   setNotificationHistory,
//   notificationSettings,
//   setNotificationSettings,
//   setToast,
// }) {
//   const [activeTab, setActiveTab] = useState("budget-plans");
//   const [selectedUser, setSelectedUser] = useState(null);
//   const [newCategory, setNewCategory] = useState({
//     name: "",
//     maxBudgetLimit: "",
//   });
//   const [editingCategory, setEditingCategory] = useState(null);
//   const [newReward, setNewReward] = useState({
//     title: "",
//     points: "",
//     type: "gift_card",
//     description: "",
//   });

//   // New state for backend data
//   const [realUsers, setRealUsers] = useState([]);
//   const [backendCategories, setBackendCategories] = useState([]);
//   const [categoriesLoading, setCategoriesLoading] = useState(false);

//   // Database notifications state
//   const [dbNotifications, setDbNotifications] = useState([]);
//   const [notificationsLoading, setNotificationsLoading] = useState(false);

//   // Pagination state
//   const [currentPage, setCurrentPage] = useState(1);
//   const notificationsPerPage = 7;
//   const [loading, setLoading] = useState(false);
//   const [selectedUserDetails, setSelectedUserDetails] = useState(null);

//   // Fetch all notifications from database
//   const fetchAllNotifications = async () => {
//     setNotificationsLoading(true);
//     try {
//       // Ensure we have user and category data before processing notifications
//       let usersData = realUsers;
//       let categoriesData = backendCategories;

//       // If user or category data is missing, fetch it
//       if (usersData.length === 0 || categoriesData.length === 0) {
//         console.log('User or category data missing, fetching...');
//         try {
//           const [fetchedCategories, fetchedUsers] = await Promise.all([
//             categoriesApi.getAll(),
//             adminApi.getAllUsersWithData()
//           ]);
//           usersData = fetchedUsers;
//           categoriesData = fetchedCategories;
//           setRealUsers(usersData);
//           setBackendCategories(categoriesData);
//         } catch (fetchError) {
//           console.error('Error fetching user/category data:', fetchError);
//         }
//       }

//       const notifications = await notificationsApi.getAll();
//       console.log('Fetched all notifications:', notifications);
//       console.log('Available users for lookup:', usersData.map(u => ({ userId: u.userId, name: u.name, email: u.email })));
//       console.log('Available categories for lookup:', categoriesData.map(c => ({ categoryId: c.categoryId, categoryName: c.categoryName })));

//       // Transform notifications for display
//       const transformedNotifications = notifications.map((notification) => {
//         try {
//           console.log('Processing notification:', notification.notificationId, 'for user:', notification.userId);

//           // Get user info - try multiple approaches
//           let user = usersData.find(u => u.userId === notification.userId);
//           if (!user) {
//             // Try alternative user ID formats
//             user = usersData.find(u => u.id === notification.userId);
//           }

//           const userName = user ? (user.name || user.email || 'Unknown User') : notification.userId;
//           console.log('Found user:', userName, 'for userId:', notification.userId);

//           // Get category info - try budget_id first, then extract from message
//           let categoryName = '-';
//           if (notification.budgetId) {
//             console.log('Looking for category for budgetId:', notification.budgetId);

//             // Find the budget plan to get category ID
//             const budgetPlan = usersData
//               .flatMap(u => u.budgetPlans || [])
//               .find(bp => bp.budgetId === notification.budgetId);

//             console.log('Found budget plan:', budgetPlan);

//             if (budgetPlan && budgetPlan.categoryId) {
//               const category = categoriesData.find(c => c.categoryId === budgetPlan.categoryId);
//               categoryName = category?.categoryName || 'Unknown Category';
//               console.log('Found category:', categoryName, 'for categoryId:', budgetPlan.categoryId);
//             }
//           }

//           // If still no category found, try to extract from message (for all notifications)
//           if (categoryName === '-') {
//             const message = notification.message;

//             // Try different message formats
//             // Format 1: "Budget Alert: Added ₹200 to Groceries. Now over budget..."
//             let categoryMatch = message.match(/to ([^.]+)\./);
//             if (categoryMatch) {
//               categoryName = categoryMatch[1];
//               console.log('Extracted category from message (format 1):', categoryName);
//             } else {
//               // Format 2: "You've gone over your Groceries budget by..."
//               categoryMatch = message.match(/your ([^b]+) budget by/);
//               if (categoryMatch) {
//                 categoryName = categoryMatch[1].trim();
//                 console.log('Extracted category from message (format 2):', categoryName);
//               }
//             }
//           }

//           return {
//             id: notification.notificationId,
//             date: new Date(notification.sentAt).toLocaleDateString(),
//             type: notification.notificationType,
//             user: userName,
//             category: categoryName,
//             message: notification.message,
//             status: 'Sent' // All notifications in DB are sent
//           };
//         } catch (error) {
//           console.error('Error transforming notification:', notification, error);
//           return {
//             id: notification.notificationId,
//             date: new Date(notification.sentAt).toLocaleDateString(),
//             type: notification.notificationType,
//             user: notification.userId,
//             category: '-',
//             message: notification.message,
//             status: 'Sent'
//           };
//         }
//       });

//       // Sort by date (newest first)
//       const sortedNotifications = transformedNotifications.sort((a, b) => {
//         const dateA = new Date(a.date);
//         const dateB = new Date(b.date);
//         return dateB - dateA;
//       });

//       console.log('Final transformed notifications:', sortedNotifications);
//       setDbNotifications(sortedNotifications);
//     } catch (error) {
//       console.error('Failed to fetch notifications:', error);
//       setDbNotifications([]);
//     } finally {
//       setNotificationsLoading(false);
//     }
//   };

//   // Fetch categories from backend
//   const fetchCategories = async () => {
//     setCategoriesLoading(true);
//     try {
//       const categoriesData = await categoriesApi.getAll();
//       setBackendCategories(categoriesData);
//       console.log('Fetched categories:', categoriesData);
//     } catch (error) {
//       console.error("Error fetching categories:", error);
//       showToast(setToast, "Error loading categories", "error");
//     } finally {
//       setCategoriesLoading(false);
//     }
//   };

//   // Fetch real data from backend
//   useEffect(() => {
//     const fetchData = async () => {
//       setLoading(true);
//       try {
//         // Fetch categories and users with their data
//         const [categoriesData, usersData] = await Promise.all([
//           categoriesApi.getAll(),
//           adminApi.getAllUsersWithData()
//         ]);

//         setBackendCategories(categoriesData);
//         setRealUsers(usersData);

//         showToast(setToast, "Admin data loaded successfully", "success");
//       } catch (error) {
//         console.error("Error fetching admin data:", error);
//         showToast(setToast, "Error loading admin data", "error");
//       } finally {
//         setLoading(false);
//       }
//     };

//     if (activeTab === "user-management") {
//       fetchData();
//     }
//   }, [activeTab, setToast]);

//   // Fetch categories when Budget Plans tab is active
//   useEffect(() => {
//     if (activeTab === "budget-plans") {
//       fetchCategories();
//     }
//   }, [activeTab]);

//   // Fetch notifications when switching to notifications tab
//   useEffect(() => {
//     if (activeTab === "notifications") {
//       fetchAllNotifications();
//       loadAdminNotificationSettings();
//     }
//   }, [activeTab]);

//   // Fetch detailed user data when a user is selected
//   useEffect(() => {
//     const fetchUserDetails = async () => {
//       if (selectedUser && selectedUser.userId) {
//         setLoading(true);
//         try {
//           const userDetails = await adminApi.getUserDetails(selectedUser.userId);
//           setSelectedUserDetails(userDetails);
//         } catch (error) {
//           console.error("Error fetching user details:", error);
//           showToast(setToast, "Error loading user details", "error");
//         } finally {
//           setLoading(false);
//         }
//       }
//     };

//     fetchUserDetails();
//   }, [selectedUser, setToast]);

//   // Calculate user spending by category (updated for real data)
//   const getUserSpending = (user, categoryName) => {
//     // Use pre-calculated spendingByCategory if available
//     if (user.spendingByCategory && user.spendingByCategory[categoryName]) {
//       return user.spendingByCategory[categoryName];
//     }

//     // Fallback to calculating from transactions using categoryId
//     if (!user.transactions || !Array.isArray(user.transactions)) {
//       console.log(`No transactions found for user ${user.userId || user.name}`);
//       return 0;
//     }

//     // Find the category ID for the given category name
//     const category = backendCategories.find(cat => (cat.categoryName || cat.name) === categoryName);
//     if (!category) {
//       console.log(`Category not found: ${categoryName}`);
//       return 0;
//     }

//     const categorySpending = user.transactions
//       .filter((t) => t.categoryId === category.categoryId)
//       .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

//     // Debug logging
//     if (categorySpending > 0) {
//       console.log(`Category ${categoryName} (ID: ${category.categoryId}) spending for ${user.name}: ₹${categorySpending}`);
//     }

//     return categorySpending;
//   };

//   // Get budget for category (updated for real data)
//   const getBudgetForCategory = (user, categoryName) => {
//     if (!user.budgetPlans || !Array.isArray(user.budgetPlans)) return 0;

//     // Find the category ID for the given category name
//     const category = backendCategories.find(cat => (cat.categoryName || cat.name) === categoryName);
//     if (!category) return 0;

//     const budgetPlan = user.budgetPlans.find(bp => bp.categoryId === category.categoryId);
//     return budgetPlan ? parseFloat(budgetPlan.budgetAmount || 0) : 0;
//   };











//   // Load admin notification settings from backend
//   const loadAdminNotificationSettings = async () => {
//     try {
//       const backendSettings = await adminNotificationSettingsApi.get();
//       console.log('Loaded admin notification settings:', backendSettings);

//       // Update the notification settings state with backend data
//       setNotificationSettings(prev => ({
//         ...prev,
//         budgetAlerts: backendSettings.budgetAlertsEnabled,
//         rewardNotifications: backendSettings.rewardNotificationsEnabled,
//       }));
//     } catch (error) {
//       console.error('Failed to load admin notification settings:', error);
//       // Keep default settings if loading fails
//     }
//   };

//   // Toggle notification setting and sync with backend
//   const toggleNotificationSetting = async (key) => {
//     const newSettings = { ...notificationSettings, [key]: !notificationSettings[key] };
//     setNotificationSettings(newSettings);

//     try {
//       // Sync with backend
//       const backendSettings = {
//         budgetAlertsEnabled: newSettings.budgetAlerts,
//         rewardNotificationsEnabled: newSettings.rewardNotifications,
//       };
//       await adminNotificationSettingsApi.update(backendSettings);
//       showToast(setToast, `${key} ${newSettings[key] ? 'enabled' : 'disabled'}`, 'success');
//     } catch (error) {
//       console.error('Failed to update admin notification settings:', error);
//       // Revert the change if backend update fails
//       setNotificationSettings((prev) => ({ ...prev, [key]: !prev[key] }));
//       showToast(setToast, 'Failed to update notification settings', 'error');
//     }
//   };



//   // Handle new category creation
//   const handleAddCategory = async () => {
//     if (!newCategory.name || !newCategory.maxBudgetLimit) {
//       showToast(setToast, "Please fill in category name and max budget limit", "error");
//       return;
//     }

//     setCategoriesLoading(true);
//     try {
//       // Create category in backend
//       const categoryData = {
//         categoryName: newCategory.name,
//         description: `Budget category with max limit of ₹${newCategory.maxBudgetLimit}`
//       };

//       const createdCategory = await categoriesApi.create(categoryData);
//       console.log('Created category:', createdCategory);

//       // Update local state with the new category
//       setBackendCategories(prev => [...prev, createdCategory]);

//       // Also update the old categories state for backward compatibility
//       setCategories([...categories, newCategory.name]);
//       setBudgetLimits({ ...budgetLimits, [newCategory.name]: Number(newCategory.maxBudgetLimit) });

//       setNewCategory({
//         name: "",
//         maxBudgetLimit: "",
//       });
//       showToast(setToast, "Category added successfully", "success");
//     } catch (error) {
//       console.error("Error creating category:", error);
//       showToast(setToast, "Error adding category. Please try again.", "error");
//     } finally {
//       setCategoriesLoading(false);
//     }
//   };

//   // Handle setting budget limit
//   const handleSetBudgetLimit = (category) => {
//     const currentLimit = budgetLimits[category] || 5000;

//     if (!currentLimit || currentLimit <= 0) {
//       showToast(setToast, "Please set a valid maximum budget limit greater than 0", "error");
//       return;
//     }

//     showToast(setToast, `✅ Budget limit of ₹${currentLimit} confirmed for ${category}. Users can now set budgets up to this amount.`, "success");
//   };

//   // Handle category deletion
//   const handleDeleteCategory = async (categoryId, categoryName) => {
//     if (!window.confirm(`Are you sure you want to delete the category "${categoryName}"? This action cannot be undone.`)) {
//       return;
//     }

//     setCategoriesLoading(true);
//     try {
//       // Delete category from backend
//       await categoriesApi.delete(categoryId);

//       // Update local state
//       setBackendCategories(prev => prev.filter(cat => cat.categoryId !== categoryId));

//       // Also update the old categories state for backward compatibility
//       setCategories(categories.filter((c) => c !== categoryName));
//       const newBudgetLimits = { ...budgetLimits };
//       delete newBudgetLimits[categoryName];
//       setBudgetLimits(newBudgetLimits);

//       showToast(setToast, "Category removed successfully", "info");
//     } catch (error) {
//       console.error("Error deleting category:", error);
//       showToast(setToast, "Error deleting category. Please try again.", "error");
//     } finally {
//       setCategoriesLoading(false);
//     }
//   };

//   // Handle reward addition
//   const handleAddReward = () => {
//     if (!newReward.title || !newReward.points || !newReward.description) {
//       showToast(setToast, "Please fill in all reward fields", "error");
//       return;
//     }

//     const reward = {
//       id: Date.now(),
//       title: newReward.title,
//       points: Number(newReward.points),
//       type: newReward.type,
//       description: newReward.description,
//       enabled: true,
//     };

//     setAvailableRewards([...availableRewards, reward]);
//     setNewReward({ title: "", points: "", type: "gift_card", description: "" });
//     showToast(setToast, "Reward added successfully", "success");
//   };

//   // Toggle reward status
//   const toggleReward = (rewardId) => {
//     setAvailableRewards(
//       availableRewards.map((r) =>
//         r.id === rewardId ? { ...r, enabled: !r.enabled } : r
//       )
//     );
//   };

//   // Delete reward
//   const deleteReward = (rewardId) => {
//     setAvailableRewards(availableRewards.filter((r) => r.id !== rewardId));
//     showToast(setToast, "Reward removed", "info");
//   };

//   // Get notification stats (updated to use database notifications)
//   const getNotificationStats = () => {
//     const total = dbNotifications.length;
//     const sent = dbNotifications.filter((n) => n.status === "Sent").length;
//     const budgetAlerts = dbNotifications.filter(
//       (n) => n.type === "BUDGET_ALERT"
//     ).length;
//     const rewardClaimed = dbNotifications.filter(
//       (n) => n.type === "REWARD_CLAIMED"
//     ).length;

//     return { total, sent, budgetAlerts, rewardClaimed };
//   };

//   // Get notifications for current page
//   const getCurrentPageNotifications = () => {
//     const startIndex = (currentPage - 1) * notificationsPerPage;
//     const endIndex = startIndex + notificationsPerPage;
//     return dbNotifications.slice(startIndex, endIndex);
//   };

//   const stats = getNotificationStats();

//   return (
//     <div className="p-6 max-w-7xl mx-auto">
//       <div className="mb-8">
//         <h2 className="text-2xl font-bold text-red-700 mb-2">
//           Admin Dashboard
//         </h2>
//         <p className="text-gray-600">
//           Manage budgets, users, rewards, notifications and system features
//         </p>
//       </div>

//       {/* Tab Navigation */}
//       <div className="flex space-x-4 mb-6 border-b">
//         {[
//           "budget-plans",
//           "user-management",
//           "notifications",
//           "rewards",
//           "features",
//         ].map((tab) => (
//           <button
//             key={tab}
//             onClick={() => setActiveTab(tab)}
//             className={`px-4 py-2 font-medium border-b-2 transition-colors ${
//               activeTab === tab
//                 ? "border-red-600 text-red-600"
//                 : "border-transparent text-gray-600 hover:text-gray-900"
//             }`}
//           >
//             {tab
//               .split("-")
//               .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
//               .join(" ")}
//           </button>
//         ))}
//       </div>

//       {/* Budget Plans Tab */}
//       {activeTab === "budget-plans" && (
//         <div className="space-y-6">
//           {/* Create New Category */}
//           <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
//             <h3 className="text-lg font-semibold mb-4">
//               Create Budget Category
//             </h3>
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//               <input
//                 type="text"
//                 placeholder="Category Name"
//                 value={newCategory.name}
//                 onChange={(e) =>
//                   setNewCategory({ ...newCategory, name: e.target.value })
//                 }
//                 className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-600"
//                 disabled={categoriesLoading}
//               />
//               <input
//                 type="number"
//                 placeholder="Max Budget Limit (₹)"
//                 value={newCategory.maxBudgetLimit}
//                 onChange={(e) =>
//                   setNewCategory({ ...newCategory, maxBudgetLimit: e.target.value })
//                 }
//                 className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-600"
//                 disabled={categoriesLoading}
//               />
//               <button
//                 onClick={handleAddCategory}
//                 disabled={categoriesLoading}
//                 className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center justify-center disabled:bg-gray-400 disabled:cursor-not-allowed"
//               >
//                 {categoriesLoading ? (
//                   <Loader className="w-4 h-4 mr-2 animate-spin" />
//                 ) : (
//                   <Plus className="w-4 h-4 mr-2" />
//                 )}
//                 Add
//               </button>
//             </div>
//           </div>

//           {/* Existing Categories */}
//           <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
//             <div className="flex justify-between items-center mb-4">
//               <h3 className="text-lg font-semibold">
//                 Manage Budget Categories
//               </h3>
//               {categoriesLoading && <Loader className="w-4 h-4 animate-spin" />}
//             </div>
//             {backendCategories.length === 0 && !categoriesLoading ? (
//               <div className="text-center py-8 text-gray-500">
//                 <AlertCircle className="w-12 h-12 mx-auto mb-3 text-gray-400" />
//                 <p>
//                   No budget categories available. Create a category above to get
//                   started.
//                 </p>
//               </div>
//             ) : categoriesLoading ? (
//               <div className="text-center py-8">
//                 <Loader className="w-8 h-8 mx-auto mb-3 text-gray-400 animate-spin" />
//                 <p className="text-gray-500">Loading categories...</p>
//               </div>
//             ) : (
//               <div className="overflow-x-auto">
//                 <table className="w-full">
//                   <thead>
//                     <tr className="border-b">
//                       <th className="text-left py-2">Category</th>
//                       <th className="text-left py-2">Max Budget Limit (₹)</th>
//                       <th className="text-left py-2">Actions</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {backendCategories.map((category) => (
//                       <tr key={category.categoryId} className="border-b">
//                         <td className="py-3 font-medium">{category.categoryName}</td>
//                         <td className="py-3">
//                           <input
//                             type="number"
//                             value={budgetLimits[category.categoryName] || 5000}
//                             onChange={(e) =>
//                               setBudgetLimits({
//                                 ...budgetLimits,
//                                 [category.categoryName]: Number(e.target.value),
//                               })
//                             }
//                             className="w-28 px-2 py-1 border rounded"
//                             min="1"
//                             disabled={categoriesLoading}
//                           />
//                         </td>
//                         <td className="py-3">
//                           <div className="flex items-center space-x-2">
//                             <button
//                               onClick={() => handleSetBudgetLimit(category.categoryName)}
//                               className="text-green-600 hover:text-green-800 p-1 rounded hover:bg-green-50"
//                               title="Confirm Budget Limit"
//                               disabled={categoriesLoading}
//                             >
//                               <Check className="w-4 h-4" />
//                             </button>
//                             <button
//                               onClick={() => handleDeleteCategory(category.categoryId, category.categoryName)}
//                               className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50"
//                               title="Delete Category"
//                               disabled={categoriesLoading}
//                             >
//                               <Trash2 className="w-4 h-4" />
//                             </button>
//                           </div>
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* User Management Tab */}
//       {activeTab === "user-management" && (
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//           {/* User List */}
//           <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
//             <div className="flex justify-between items-center mb-4">
//               <h3 className="text-lg font-semibold">Users</h3>
//               {loading && <Loader className="w-4 h-4 animate-spin" />}
//             </div>
//             <div className="space-y-3">
//               {realUsers.length === 0 && !loading ? (
//                 <div className="text-center py-8 text-gray-500">
//                   <Users className="w-12 h-12 mx-auto mb-3 text-gray-400" />
//                   <p>No users found in the database.</p>
//                 </div>
//               ) : (
//                 realUsers.map((user) => {
//                   // Check if user has any over-budget categories
//                   const overBudgetCategories = backendCategories.filter((cat) => {
//                     const categoryName = cat.categoryName || cat.name;
//                     const spent = getUserSpending(user, categoryName);
//                     const budget = getBudgetForCategory(user, categoryName);
//                     return budget > 0 && spent > budget;
//                   });

//                   return (
//                     <div
//                       key={user.userId}
//                       onClick={() => setSelectedUser(user)}
//                       className={`p-3 rounded-lg cursor-pointer transition-colors ${
//                         selectedUser?.userId === user.userId
//                           ? "bg-red-50 border border-red-200"
//                           : "bg-gray-50 hover:bg-gray-100"
//                       }`}
//                     >
//                       <div className="font-medium">{user.name || 'Unknown User'}</div>
//                       <div className="text-sm text-gray-500">{user.email || user.userId}</div>
//                       <div className="flex justify-between mt-2">
//                         <span className="text-sm text-yellow-600 font-medium">
//                           {user.points || 0} pts
//                         </span>
//                         <span className="text-sm text-gray-600">
//                           {user.transactions?.length || 0} transactions
//                         </span>
//                       </div>
//                       {overBudgetCategories.length > 0 && (
//                         <div className="mt-2 text-xs text-red-600 flex items-center">
//                           <AlertCircle className="w-3 h-3 mr-1" />
//                           Over budget in {overBudgetCategories.length} categories
//                         </div>
//                       )}
//                     </div>
//                   );
//                 })
//               )}
//             </div>
//           </div>

//           {/* User Details */}
//           <div className="lg:col-span-2 space-y-6">
//             {selectedUser ? (
//               <>
//                 <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
//                   <div className="flex justify-between items-center mb-4">
//                     <h3 className="text-lg font-semibold">
//                       User Spending & Rewards
//                     </h3>
//                     {loading && <Loader className="w-4 h-4 animate-spin" />}
//                   </div>
//                   <div className="grid grid-cols-1 gap-4 mb-6">
//                     <div className="p-4 bg-blue-50 rounded-lg">
//                       <div className="text-sm text-gray-600">Total Points</div>
//                       <div className="text-2xl font-bold text-blue-600">
//                         {selectedUser.points || 0}
//                       </div>
//                     </div>
//                   </div>

//                   <h4 className="font-medium mb-3">Individual Category Spending</h4>
//                   {backendCategories.length === 0 ? (
//                     <div className="text-center py-4 text-gray-500">
//                       <AlertCircle className="w-8 h-8 mx-auto mb-2 text-gray-400" />
//                       <p>No categories found</p>
//                     </div>
//                   ) : (
//                     <div className="space-y-3">
//                       {backendCategories.map((category) => {
//                         const categoryName = category.categoryName || category.name;
//                         const spent = getUserSpending(selectedUser, categoryName);
//                         const budget = getBudgetForCategory(selectedUser, categoryName);
//                         const percentage = budget > 0 ? (spent / budget) * 100 : 0;



//                         // Count transactions in this category
//                         const categoryTransactions = selectedUser.transactions?.filter(
//                           t => t.categoryId === category.categoryId
//                         ) || [];

//                         return (
//                           <div
//                             key={category.categoryId}
//                             className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm"
//                           >
//                             <div className="flex justify-between items-start mb-3">
//                               <div>
//                                 <span className="font-semibold text-gray-800">{categoryName}</span>
//                                 <div className="text-xs text-gray-500 mt-1">
//                                   {categoryTransactions.length} transaction{categoryTransactions.length !== 1 ? 's' : ''}
//                                 </div>
//                               </div>
//                               <div className="text-right">
//                                 <div className="text-lg font-bold text-gray-800">
//                                   ₹{Math.round(spent)}
//                                 </div>
//                                 <div className="text-xs text-gray-500">
//                                   of ₹{Math.round(budget)} budget
//                                 </div>
//                               </div>
//                             </div>

//                             {budget > 0 ? (
//                               <>
//                                 <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
//                                   <div
//                                     className={`h-3 rounded-full transition-all duration-300 ${
//                                       percentage > 100
//                                         ? "bg-red-500"
//                                         : percentage > 75
//                                         ? "bg-yellow-500"
//                                         : "bg-green-500"
//                                     }`}
//                                     style={{ width: `${Math.min(percentage, 100)}%` }}
//                                   />
//                                 </div>

//                                 <div className="flex justify-between items-center text-sm">
//                                   <div className="flex items-center">
//                                     {percentage > 100 ? (
//                                       <span className="text-red-600 flex items-center font-medium">
//                                         <AlertCircle className="w-4 h-4 mr-1" />
//                                         Over by ₹{Math.round(spent - budget)}
//                                       </span>
//                                     ) : percentage > 75 ? (
//                                       <span className="text-yellow-600 font-medium">
//                                         {Math.round(percentage)}% used - Close to limit
//                                       </span>
//                                     ) : (
//                                       <span className="text-green-600 font-medium">
//                                         {Math.round(percentage)}% used - Within budget
//                                       </span>
//                                     )}
//                                   </div>

//                                   {budget > spent && (
//                                     <span className="text-gray-600">
//                                       ₹{Math.round(budget - spent)} remaining
//                                     </span>
//                                   )}
//                                 </div>
//                               </>
//                             ) : (
//                               <div className="text-center py-2">
//                                 <span className="text-gray-500 text-sm">No budget set for this category</span>
//                               </div>
//                             )}
//                           </div>
//                         );
//                       })}
//                     </div>
//                   )}
//                 </div>

//                 {/* Additional User Information */}
//                 <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
//                   <h3 className="text-lg font-semibold mb-4">Transaction Summary</h3>
//                   <div className="grid grid-cols-2 gap-4">
//                     <div className="p-4 bg-gray-50 rounded-lg">
//                       <div className="text-sm text-gray-600">Total Transactions</div>
//                       <div className="text-xl font-bold text-gray-700">
//                         {selectedUser.transactions?.length || 0}
//                       </div>
//                     </div>
//                     <div className="p-4 bg-gray-50 rounded-lg">
//                       <div className="text-sm text-gray-600">Total Spent</div>
//                       <div className="text-xl font-bold text-gray-700">
//                         ₹{Math.round(selectedUser.totalSpent || 0)}
//                       </div>
//                     </div>
//                   </div>

//                 </div>
//               </>
//             ) : (
//               <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
//                 <div className="text-center py-8">
//                   <Users className="w-12 h-12 mx-auto mb-3 text-gray-400" />
//                   <p className="text-gray-500">
//                     Select a user to view their spending and rewards details
//                   </p>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* Notifications Tab */}
//       {activeTab === "notifications" && (
//         <div className="space-y-6">
//           {/* Notification Settings */}
//           <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//             <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
//               <h3 className="text-lg font-semibold mb-4">
//                 Notification Settings
//               </h3>

//               {/* Notification Types */}
//               <div className="space-y-4 mb-6">
//                 <h4 className="text-sm font-medium text-gray-700">
//                   Notification Types
//                 </h4>
//                 {Object.entries({
//                   budgetAlerts: "Budget Alerts",
//                   rewardNotifications: "Reward Notifications",
//                 }).map(([key, label]) => (
//                   <div key={key} className="flex items-center justify-between">
//                     <span className="text-gray-700">{label}</span>
//                     <button
//                       onClick={() => toggleNotificationSetting(key)}
//                       className={`${
//                         notificationSettings[key]
//                           ? "text-green-600"
//                           : "text-gray-400"
//                       }`}
//                     >
//                       {notificationSettings[key] ? (
//                         <ToggleRight className="w-6 h-6" />
//                       ) : (
//                         <ToggleLeft className="w-6 h-6" />
//                       )}
//                     </button>
//                   </div>
//                 ))}
//               </div>

//               {/* Frequency */}
//               <div className="mb-6">
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Notification Frequency
//                 </label>
//                 <select
//                   value={notificationSettings.frequency}
//                   onChange={(e) =>
//                     setNotificationSettings({
//                       ...notificationSettings,
//                       frequency: e.target.value,
//                     })
//                   }
//                   className="w-full px-3 py-2 border rounded-lg"
//                 >
//                   <option value="immediate">Immediate</option>
//                   <option value="daily">Daily Digest</option>
//                   <option value="weekly">Weekly Summary</option>
//                 </select>
//               </div>




//             </div>

//             {/* Notification Stats */}
//             <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
//               <h3 className="text-lg font-semibold mb-4">
//                 Notification Statistics
//               </h3>
//               <div className="grid grid-cols-2 gap-4 mb-6">
//                 <div className="p-4 bg-blue-50 rounded-lg text-center">
//                   <div className="text-2xl font-bold text-blue-600">
//                     {stats.total}
//                   </div>
//                   <div className="text-sm text-gray-600">Total Sent</div>
//                 </div>
//                 <div className="p-4 bg-red-50 rounded-lg text-center">
//                   <div className="text-2xl font-bold text-red-600">
//                     {stats.budgetAlerts}
//                   </div>
//                   <div className="text-sm text-gray-600">Budget Alerts</div>
//                 </div>
//                 <div className="p-4 bg-green-50 rounded-lg text-center">
//                   <div className="text-2xl font-bold text-green-600">
//                     {stats.sent}
//                   </div>
//                   <div className="text-sm text-gray-600">Delivered</div>
//                 </div>
//                 <div className="p-4 bg-purple-50 rounded-lg text-center">
//                   <div className="text-2xl font-bold text-purple-600">
//                     {stats.rewardClaimed}
//                   </div>
//                   <div className="text-sm text-gray-600">Reward Claimed</div>
//                 </div>
//               </div>


//             </div>
//           </div>

//           {/* Notification History */}
//           <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
//             <div className="flex justify-between items-center mb-4">
//               <h3 className="text-lg font-semibold">Notification History</h3>
//               <button
//                 onClick={fetchAllNotifications}
//                 disabled={notificationsLoading}
//                 className="text-sm text-blue-600 hover:text-blue-800 disabled:text-gray-400"
//               >
//                 {notificationsLoading ? 'Loading...' : '🔄 Refresh'}
//               </button>
//             </div>

//             {notificationsLoading ? (
//               <div className="text-center py-8">
//                 <Loader className="w-8 h-8 mx-auto mb-3 text-gray-400 animate-spin" />
//                 <p className="text-gray-500">Loading notifications...</p>
//               </div>
//             ) : dbNotifications.length === 0 ? (
//               <div className="text-center py-8 text-gray-500">
//                 <Bell className="w-12 h-12 mx-auto mb-3 text-gray-400" />
//                 <p>
//                   No notifications found in database.
//                 </p>
//               </div>
//             ) : (
//               <div className="overflow-x-auto">
//                 <table className="w-full">
//                   <thead>
//                     <tr className="border-b text-left">
//                       <th className="py-2 text-sm font-medium text-gray-700">
//                         Date
//                       </th>
//                       <th className="py-2 text-sm font-medium text-gray-700">
//                         Type
//                       </th>
//                       <th className="py-2 text-sm font-medium text-gray-700">
//                         User
//                       </th>
//                       <th className="py-2 text-sm font-medium text-gray-700">
//                         Category
//                       </th>
//                       <th className="py-2 text-sm font-medium text-gray-700">
//                         Message
//                       </th>
//                       <th className="py-2 text-sm font-medium text-gray-700">
//                         Status
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {getCurrentPageNotifications().map((notification) => (
//                       <tr key={notification.id} className="border-b">
//                         <td className="py-3 text-sm">{notification.date}</td>
//                         <td className="py-3">
//                           <span
//                             className={`text-xs px-2 py-1 rounded ${
//                               notification.type === "BUDGET_ALERT"
//                                 ? "bg-red-100 text-red-700"
//                                 : notification.type === "BUDGET_WARNING"
//                                 ? "bg-yellow-100 text-yellow-700"
//                                 : notification.type === "REWARD_EARNED"
//                                 ? "bg-green-100 text-green-700"
//                                 : notification.type === "WEEKLY_REPORT"
//                                 ? "bg-blue-100 text-blue-700"
//                                 : "bg-gray-100 text-gray-700"
//                             }`}
//                           >
//                             {notification.type.replace('_', ' ')}
//                           </span>
//                         </td>
//                         <td className="py-3 text-sm">{notification.user}</td>
//                         <td className="py-3 text-sm">{notification.category}</td>
//                         <td className="py-3 text-sm max-w-xs truncate" title={notification.message}>
//                           {notification.message}
//                         </td>
//                         <td className="py-3">
//                           <span
//                             className={`text-xs px-2 py-1 rounded ${
//                               notification.status === "Sent"
//                                 ? "bg-green-100 text-green-700"
//                                 : notification.status === "Pending"
//                                 ? "bg-yellow-100 text-yellow-700"
//                                 : "bg-red-100 text-red-700"
//                             }`}
//                           >
//                             {notification.status}
//                           </span>
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>

//                 {/* Pagination */}
//                 {dbNotifications.length > notificationsPerPage && (
//                   <div className="mt-4 flex justify-between items-center">
//                     <div className="text-sm text-gray-500">
//                       Showing {((currentPage - 1) * notificationsPerPage) + 1} to {Math.min(currentPage * notificationsPerPage, dbNotifications.length)} of {dbNotifications.length} notifications
//                     </div>
//                     <div className="flex gap-2">
//                       <button
//                         onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
//                         disabled={currentPage === 1}
//                         className="px-3 py-1 text-sm border rounded disabled:bg-gray-100 disabled:text-gray-400 hover:bg-gray-50"
//                       >
//                         Previous
//                       </button>
//                       <span className="px-3 py-1 text-sm">
//                         Page {currentPage} of {Math.ceil(dbNotifications.length / notificationsPerPage)}
//                       </span>
//                       <button
//                         onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(dbNotifications.length / notificationsPerPage)))}
//                         disabled={currentPage === Math.ceil(dbNotifications.length / notificationsPerPage)}
//                         className="px-3 py-1 text-sm border rounded disabled:bg-gray-100 disabled:text-gray-400 hover:bg-gray-50"
//                       >
//                         Next
//                       </button>
//                     </div>
//                   </div>
//                 )}
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* Rewards Management Tab */}


//         {activeTab === "rewards" && (
//           <Rewards />
//         )}

//       {/* Features Tab */}
//       {activeTab === "features" && (
//   <Features
//     activeTab={activeTab}
//     budgetFeatures={budgetFeatures}
//     setBudgetFeatures={setBudgetFeatures}
//     allUsers={allUsers}
//     availableRewards={availableRewards}
//     categories={categories}

//   />
// )}

//     </div>
//   );
// }






























import React, { useState, useEffect } from "react";
import {
  Users,
  Bell,
  ToggleLeft,
  ToggleRight,
  Plus,
  Trash2,
  Loader,
  AlertCircle,
  Check,
  DollarSign,
  Award,
} from "lucide-react";
import { showToast } from "../utils/notifications";
import { notificationsApi, adminNotificationSettingsApi } from "../services/api";
import Features from "./componentsAdminSection/Features";
import Rewards from "./componentsAdminSection/Rewards";
import { adminApi, categoriesApi } from "../services/api";

export default function AdminSection({
  categories,
  setCategories,
  budgetLimits,
  setBudgetLimits,
  categoryRewards,
  setCategoryRewards,
  allUsers,
  availableRewards,
  setAvailableRewards,
  budgetFeatures,
  setBudgetFeatures,
  notificationHistory,
  setNotificationHistory,
  notificationSettings,
  setNotificationSettings,
  setToast,
}) {
  const [activeTab, setActiveTab] = useState("budget-plans");
  const [selectedUser, setSelectedUser] = useState(null);
  const [newCategory, setNewCategory] = useState({
    name: "",
    maxBudgetLimit: "",
  });
  const [editingCategory, setEditingCategory] = useState(null);
  const [newReward, setNewReward] = useState({
    title: "",
    points: "",
    type: "gift_card",
    description: "",
  });

  // New state for backend data
  const [realUsers, setRealUsers] = useState([]);
  const [backendCategories, setBackendCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);

  // Database notifications state
  const [dbNotifications, setDbNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const notificationsPerPage = 7;
  const [loading, setLoading] = useState(false);
  const [selectedUserDetails, setSelectedUserDetails] = useState(null);

  // Fetch all notifications from database
  const fetchAllNotifications = async () => {
    setNotificationsLoading(true);
    try {
      // Ensure we have user and category data before processing notifications
      let usersData = realUsers;
      let categoriesData = backendCategories;

      // If user or category data is missing, fetch it
      if (usersData.length === 0 || categoriesData.length === 0) {
        console.log('User or category data missing, fetching...');
        try {
          const [fetchedCategories, fetchedUsers] = await Promise.all([
            categoriesApi.getAll(),
            adminApi.getAllUsersWithData()
          ]);
          usersData = fetchedUsers;
          categoriesData = fetchedCategories;
          setRealUsers(usersData);
          setBackendCategories(categoriesData);
        } catch (fetchError) {
          console.error('Error fetching user/category data:', fetchError);
        }
      }

      const notifications = await notificationsApi.getAll();
      console.log('Fetched all notifications:', notifications);
      console.log('Available users for lookup:', usersData.map(u => ({ userId: u.userId, name: u.name, email: u.email })));
      console.log('Available categories for lookup:', categoriesData.map(c => ({ categoryId: c.categoryId, categoryName: c.categoryName })));

      // Transform notifications for display
      const transformedNotifications = notifications.map((notification) => {
        try {
          console.log('Processing notification:', notification.notificationId, 'for user:', notification.userId);

          // Get user info - try multiple approaches
          let user = usersData.find(u => u.userId === notification.userId);
          if (!user) {
            // Try alternative user ID formats
            user = usersData.find(u => u.id === notification.userId);
          }

          const userName = user ? (user.name || user.email || 'Unknown User') : notification.userId;
          console.log('Found user:', userName, 'for userId:', notification.userId);

          // Get category info - try budget_id first, then extract from message
          let categoryName = '-';
          if (notification.budgetId) {
            console.log('Looking for category for budgetId:', notification.budgetId);

            // Find the budget plan to get category ID
            const budgetPlan = usersData
              .flatMap(u => u.budgetPlans || [])
              .find(bp => bp.budgetId === notification.budgetId);

            console.log('Found budget plan:', budgetPlan);

            if (budgetPlan && budgetPlan.categoryId) {
              const category = categoriesData.find(c => c.categoryId === budgetPlan.categoryId);
              categoryName = category?.categoryName || 'Unknown Category';
              console.log('Found category:', categoryName, 'for categoryId:', budgetPlan.categoryId);
            }
          }

          // If still no category found, try to extract from message (for all notifications)
          if (categoryName === '-') {
            const message = notification.message;

            // Try different message formats
            // Format 1: "Budget Alert: Added ₹200 to Groceries. Now over budget..."
            let categoryMatch = message.match(/to ([^.]+)\./);
            if (categoryMatch) {
              categoryName = categoryMatch[1];
              console.log('Extracted category from message (format 1):', categoryName);
            } else {
              // Format 2: "You've gone over your Groceries budget by..."
              categoryMatch = message.match(/your ([^b]+) budget by/);
              if (categoryMatch) {
                categoryName = categoryMatch[1].trim();
                console.log('Extracted category from message (format 2):', categoryName);
              }
            }
          }

          return {
            id: notification.notificationId,
            date: new Date(notification.sentAt).toLocaleDateString(),
            type: notification.notificationType,
            user: userName,
            category: categoryName,
            message: notification.message,
            status: 'Sent' // All notifications in DB are sent
          };
        } catch (error) {
          console.error('Error transforming notification:', notification, error);
          return {
            id: notification.notificationId,
            date: new Date(notification.sentAt).toLocaleDateString(),
            type: notification.notificationType,
            user: notification.userId,
            category: '-',
            message: notification.message,
            status: 'Sent'
          };
        }
      });

      // Sort by date (newest first)
      const sortedNotifications = transformedNotifications.sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        return dateB - dateA;
      });

      console.log('Final transformed notifications:', sortedNotifications);
      setDbNotifications(sortedNotifications);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      setDbNotifications([]);
    } finally {
      setNotificationsLoading(false);
    }
  };

  // Fetch categories from backend
  const fetchCategories = async () => {
    setCategoriesLoading(true);
    try {
      const categoriesData = await categoriesApi.getAll();
      setBackendCategories(categoriesData);
      console.log('Fetched categories:', categoriesData);
    } catch (error) {
      console.error("Error fetching categories:", error);
      showToast(setToast, "Error loading categories", "error");
    } finally {
      setCategoriesLoading(false);
    }
  };

  // Fetch real data from backend
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch categories and users with their data
        const [categoriesData, usersData] = await Promise.all([
          categoriesApi.getAll(),
          adminApi.getAllUsersWithData()
        ]);

        setBackendCategories(categoriesData);
        setRealUsers(usersData);

        showToast(setToast, "Admin data loaded successfully", "success");
      } catch (error) {
        console.error("Error fetching admin data:", error);
        showToast(setToast, "Error loading admin data", "error");
      } finally {
        setLoading(false);
      }
    };

    if (activeTab === "user-management") {
      fetchData();
    }
  }, [activeTab, setToast]);

  // Fetch categories when Budget Plans tab is active
  useEffect(() => {
    if (activeTab === "budget-plans") {
      fetchCategories();
    }
  }, [activeTab]);

  // Fetch notifications when switching to notifications tab
  useEffect(() => {
    if (activeTab === "notifications") {
      fetchAllNotifications();
      loadAdminNotificationSettings();
    }
  }, [activeTab]);

  // Fetch detailed user data when a user is selected
  useEffect(() => {
    const fetchUserDetails = async () => {
      if (selectedUser && selectedUser.userId) {
        setLoading(true);
        try {
          const userDetails = await adminApi.getUserDetails(selectedUser.userId);
          setSelectedUserDetails(userDetails);
        } catch (error) {
          console.error("Error fetching user details:", error);
          showToast(setToast, "Error loading user details", "error");
        } finally {
          setLoading(false);
        }
      }
    };

    fetchUserDetails();
  }, [selectedUser, setToast]);

  // Calculate user spending by category (updated for real data)
  const getUserSpending = (user, categoryName) => {
    // Use pre-calculated spendingByCategory if available
    if (user.spendingByCategory && user.spendingByCategory[categoryName]) {
      return user.spendingByCategory[categoryName];
    }

    // Fallback to calculating from transactions using categoryId
    if (!user.transactions || !Array.isArray(user.transactions)) {
      console.log(`No transactions found for user ${user.userId || user.name}`);
      return 0;
    }

    // Find the category ID for the given category name
    const category = backendCategories.find(cat => (cat.categoryName || cat.name) === categoryName);
    if (!category) {
      console.log(`Category not found: ${categoryName}`);
      return 0;
    }

    const categorySpending = user.transactions
      .filter((t) => t.categoryId === category.categoryId)
      .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

    // Debug logging
    if (categorySpending > 0) {
      console.log(`Category ${categoryName} (ID: ${category.categoryId}) spending for ${user.name}: ₹${categorySpending}`);
    }

    return categorySpending;
  };

  // Get budget for category (updated for real data)
  const getBudgetForCategory = (user, categoryName) => {
    if (!user.budgetPlans || !Array.isArray(user.budgetPlans)) return 0;

    // Find the category ID for the given category name
    const category = backendCategories.find(cat => (cat.categoryName || cat.name) === categoryName);
    if (!category) return 0;

    const budgetPlan = user.budgetPlans.find(bp => bp.categoryId === category.categoryId);
    return budgetPlan ? parseFloat(budgetPlan.budgetAmount || 0) : 0;
  };











  // Load admin notification settings from backend
  const loadAdminNotificationSettings = async () => {
    try {
      const backendSettings = await adminNotificationSettingsApi.get();
      console.log('Loaded admin notification settings:', backendSettings);

      // Update the notification settings state with backend data
      setNotificationSettings(prev => ({
        ...prev,
        budgetAlerts: backendSettings.budgetAlertsEnabled,
        rewardNotifications: backendSettings.rewardNotificationsEnabled,
      }));
    } catch (error) {
      console.error('Failed to load admin notification settings:', error);
      // Keep default settings if loading fails
    }
  };

  // Toggle notification setting and sync with backend
  const toggleNotificationSetting = async (key) => {
    const newSettings = { ...notificationSettings, [key]: !notificationSettings[key] };
    setNotificationSettings(newSettings);

    try {
      // Sync with backend
      const backendSettings = {
        budgetAlertsEnabled: newSettings.budgetAlerts,
        rewardNotificationsEnabled: newSettings.rewardNotifications,
      };
      await adminNotificationSettingsApi.update(backendSettings);
      showToast(setToast, `${key} ${newSettings[key] ? 'enabled' : 'disabled'}`, 'success');
    } catch (error) {
      console.error('Failed to update admin notification settings:', error);
      // Revert the change if backend update fails
      setNotificationSettings((prev) => ({ ...prev, [key]: !prev[key] }));
      showToast(setToast, 'Failed to update notification settings', 'error');
    }
  };



  // Handle new category creation
  const handleAddCategory = async () => {
    if (!newCategory.name || !newCategory.maxBudgetLimit) {
      showToast(setToast, "Please fill in category name and max budget limit", "error");
      return;
    }

    setCategoriesLoading(true);
    try {
      // Create category in backend
      const categoryData = {
        categoryName: newCategory.name,
        description: `Budget category with max limit of ₹${newCategory.maxBudgetLimit}`
      };

      const createdCategory = await categoriesApi.create(categoryData);
      console.log('Created category:', createdCategory);

      // Update local state with the new category
      setBackendCategories(prev => [...prev, createdCategory]);

      // Also update the old categories state for backward compatibility
      setCategories([...categories, newCategory.name]);
      setBudgetLimits({ ...budgetLimits, [newCategory.name]: Number(newCategory.maxBudgetLimit) });

      setNewCategory({
        name: "",
        maxBudgetLimit: "",
      });
      showToast(setToast, "Category added successfully", "success");
    } catch (error) {
      console.error("Error creating category:", error);
      showToast(setToast, "Error adding category. Please try again.", "error");
    } finally {
      setCategoriesLoading(false);
    }
  };

  // Handle setting budget limit
  const handleSetBudgetLimit = (category) => {
    const currentLimit = budgetLimits[category] || 5000;

    if (!currentLimit || currentLimit <= 0) {
      showToast(setToast, "Please set a valid maximum budget limit greater than 0", "error");
      return;
    }

    showToast(setToast, `✅ Budget limit of ₹${currentLimit} confirmed for ${category}. Users can now set budgets up to this amount.`, "success");
  };

  // Handle category deletion
  const handleDeleteCategory = async (categoryId, categoryName) => {
    if (!window.confirm(`Are you sure you want to delete the category "${categoryName}"? This action cannot be undone.`)) {
      return;
    }

    setCategoriesLoading(true);
    try {
      // Delete category from backend
      await categoriesApi.delete(categoryId);

      // Update local state
      setBackendCategories(prev => prev.filter(cat => cat.categoryId !== categoryId));

      // Also update the old categories state for backward compatibility
      setCategories(categories.filter((c) => c !== categoryName));
      const newBudgetLimits = { ...budgetLimits };
      delete newBudgetLimits[categoryName];
      setBudgetLimits(newBudgetLimits);

      showToast(setToast, "Category removed successfully", "info");
    } catch (error) {
      console.error("Error deleting category:", error);
      showToast(setToast, "Error deleting category. Please try again.", "error");
    } finally {
      setCategoriesLoading(false);
    }
  };

  // Handle reward addition
  const handleAddReward = () => {
    if (!newReward.title || !newReward.points || !newReward.description) {
      showToast(setToast, "Please fill in all reward fields", "error");
      return;
    }

    const reward = {
      id: Date.now(),
      title: newReward.title,
      points: Number(newReward.points),
      type: newReward.type,
      description: newReward.description,
      enabled: true,
    };

    setAvailableRewards([...availableRewards, reward]);
    setNewReward({ title: "", points: "", type: "gift_card", description: "" });
    showToast(setToast, "Reward added successfully", "success");
  };

  // Toggle reward status
  const toggleReward = (rewardId) => {
    setAvailableRewards(
      availableRewards.map((r) =>
        r.id === rewardId ? { ...r, enabled: !r.enabled } : r
      )
    );
  };

  // Delete reward
  const deleteReward = (rewardId) => {
    setAvailableRewards(availableRewards.filter((r) => r.id !== rewardId));
    showToast(setToast, "Reward removed", "info");
  };

  // Get notification stats (updated to use database notifications)
  const getNotificationStats = () => {
    const total = dbNotifications.length;
    const sent = dbNotifications.filter((n) => n.status === "Sent").length;
    const budgetAlerts = dbNotifications.filter(
      (n) => n.type === "BUDGET_ALERT"
    ).length;
    const rewardClaimed = dbNotifications.filter(
      (n) => n.type === "REWARD_CLAIMED"
    ).length;

    return { total, sent, budgetAlerts, rewardClaimed };
  };

  // Get notifications for current page
  const getCurrentPageNotifications = () => {
    const startIndex = (currentPage - 1) * notificationsPerPage;
    const endIndex = startIndex + notificationsPerPage;
    return dbNotifications.slice(startIndex, endIndex);
  };

  const stats = getNotificationStats();

  return (
    <div className="p-0 w-full h-full min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {/* Hero Header */}
      <div className="relative mb-10">
        <div className="absolute inset-0 h-40 bg-gradient-to-r from-red-500 via-pink-400 to-purple-500 rounded-b-3xl shadow-xl opacity-90 z-0" />
        <div className="relative z-10 flex items-center px-8 py-10 space-x-6">
          <div className="flex items-center justify-center w-20 h-20 bg-white bg-opacity-80 rounded-2xl shadow-lg border-4 border-white">
            <Bell className="w-12 h-12 text-red-500" />
          </div>
          <div>
            <h2 className="text-4xl font-extrabold text-white drop-shadow-lg tracking-tight mb-1 flex items-center gap-2">
              Admin Dashboard
              <span className="ml-2 px-3 py-1 bg-white bg-opacity-20 rounded-full text-base font-semibold text-yellow-200 border border-yellow-100 shadow-sm">P</span>
            </h2>
            <p className="text-lg text-white/90 font-medium drop-shadow-sm">
              Manage budgets, users, rewards, notifications and system features
            </p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-4 mb-10 px-8 border-b-2 border-gray-200/60">
        {[
          { key: "budget-plans", label: "Budget Plans", icon: <DollarSign className='w-5 h-5 mr-1' /> },
          { key: "user-management", label: "User Management", icon: <Users className='w-5 h-5 mr-1' /> },
          { key: "notifications", label: "Notifications", icon: <Bell className='w-5 h-5 mr-1' /> },
          { key: "rewards", label: "Rewards", icon: <Award className='w-5 h-5 mr-1' /> },
          { key: "features", label: "Features", icon: <ToggleRight className='w-5 h-5 mr-1' /> },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center px-5 py-2 font-semibold border-b-4 transition-all duration-200 rounded-t-lg focus:outline-none shadow-sm ${activeTab === tab.key
                ? "border-red-500 text-red-600 bg-white"
                : "border-transparent text-gray-500 hover:text-red-500 hover:bg-red-50"
              }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <div className="px-4 md:px-8 max-w-7xl mx-auto">
        {/* Budget Plans Tab */}
        {activeTab === "budget-plans" && (
          <div className="space-y-8">
            {/* Create New Category */}
            <div className="card bg-gradient-to-tr from-white via-red-50 to-pink-50 border-0">
              <h3 className="text-xl font-bold mb-4 text-red-700 flex items-center gap-2">
                <Plus className="w-5 h-5 text-red-400" /> Create Budget Category
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <input
                  type="text"
                  placeholder="Category Name"
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  className="px-4 py-2 border-2 border-red-200 rounded-lg focus:ring-2 focus:ring-red-400 bg-white/80 shadow-sm"
                  disabled={categoriesLoading}
                />
                <input
                  type="number"
                  placeholder="Max Budget Limit (₹)"
                  value={newCategory.maxBudgetLimit}
                  onChange={(e) => setNewCategory({ ...newCategory, maxBudgetLimit: e.target.value })}
                  className="px-4 py-2 border-2 border-red-200 rounded-lg focus:ring-2 focus:ring-red-400 bg-white/80 shadow-sm"
                  disabled={categoriesLoading}
                />
                <button
                  onClick={handleAddCategory}
                  disabled={categoriesLoading}
                  className="px-4 py-2 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-lg font-bold shadow-lg hover:scale-105 transition-transform flex items-center justify-center disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {categoriesLoading ? (
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4 mr-2" />
                  )}
                  Add
                </button>
              </div>
            </div>

            {/* Existing Categories */}
            <div className="card bg-gradient-to-tr from-white via-blue-50 to-purple-50 border-0">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-blue-700 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-blue-400" /> Manage Budget Categories
                </h3>
                {categoriesLoading && <Loader className="w-4 h-4 animate-spin" />}
              </div>
              {backendCategories.length === 0 && !categoriesLoading ? (
                <div className="text-center py-12 text-gray-500 flex flex-col items-center">
                  <AlertCircle className="w-16 h-16 mb-4 text-gray-300" />
                  <p className="text-lg font-semibold">No budget categories available.</p>
                  <p className="text-gray-400">Create a category above to get started.</p>
                </div>
              ) : categoriesLoading ? (
                <div className="text-center py-12">
                  <Loader className="w-10 h-10 mx-auto mb-3 text-gray-400 animate-spin" />
                  <p className="text-gray-500">Loading categories...</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full rounded-xl overflow-hidden shadow-md">
                    <thead>
                      <tr className="border-b bg-gradient-to-r from-red-100 via-pink-100 to-purple-100">
                        <th className="text-left py-3 px-4 text-base font-semibold text-gray-700">Category</th>
                        <th className="text-left py-3 px-4 text-base font-semibold text-gray-700">Max Budget Limit (₹)</th>
                        <th className="text-left py-3 px-4 text-base font-semibold text-gray-700">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {backendCategories.map((category) => (
                        <tr key={category.categoryId} className="border-b hover:bg-red-50/40 transition-colors">
                          <td className="py-3 px-4 font-medium text-gray-800">{category.categoryName}</td>
                          <td className="py-3 px-4">
                            <input
                              type="number"
                              value={budgetLimits[category.categoryName] || 5000}
                              onChange={(e) =>
                                setBudgetLimits({
                                  ...budgetLimits,
                                  [category.categoryName]: Number(e.target.value),
                                })
                              }
                              className="w-28 px-2 py-1 border-2 border-blue-200 rounded focus:ring-2 focus:ring-blue-400 bg-white/80 shadow-sm"
                              min="1"
                              disabled={categoriesLoading}
                            />
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleSetBudgetLimit(category.categoryName)}
                                className="text-green-600 hover:text-green-800 p-2 rounded-lg hover:bg-green-50 transition-colors shadow-sm"
                                title="Confirm Budget Limit"
                                disabled={categoriesLoading}
                              >
                                <Check className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(category.categoryId, category.categoryName)}
                                className="text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50 transition-colors shadow-sm"
                                title="Delete Category"
                                disabled={categoriesLoading}
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* User Management Tab */}
        {activeTab === "user-management" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* User List */}
            <div className="card bg-gradient-to-br from-white via-yellow-50 to-orange-50 border-0">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-yellow-700 flex items-center gap-2">
                  <Users className="w-5 h-5 text-yellow-400" /> Users
                </h3>
                {loading && <Loader className="w-4 h-4 animate-spin" />}
              </div>
              <div className="space-y-3">
                {realUsers.length === 0 && !loading ? (
                  <div className="text-center py-10 text-gray-500">
                    <Users className="w-14 h-14 mx-auto mb-3 text-gray-300" />
                    <p className="text-lg font-semibold">No users found in the database.</p>
                  </div>
                ) : (
                  realUsers.map((user) => {
                    // Check if user has any over-budget categories
                    const overBudgetCategories = backendCategories.filter((cat) => {
                      const categoryName = cat.categoryName || cat.name;
                      const spent = getUserSpending(user, categoryName);
                      const budget = getBudgetForCategory(user, categoryName);
                      return budget > 0 && spent > budget;
                    });
                    return (
                      <div
                        key={user.userId}
                        onClick={() => setSelectedUser(user)}
                        className={`p-4 rounded-xl cursor-pointer transition-all duration-200 border-2 shadow-md hover:scale-[1.02] ${selectedUser?.userId === user.userId
                            ? "bg-yellow-50 border-yellow-300"
                            : "bg-white border-gray-100 hover:bg-yellow-100"
                          }`}
                      >
                        <div className="font-semibold text-lg text-gray-800">{user.name || 'Unknown User'}</div>
                        <div className="text-sm text-gray-500">{user.email || user.userId}</div>
                        <div className="flex justify-between mt-2">
                          <span className="text-sm text-yellow-700 font-semibold bg-yellow-100 px-2 py-1 rounded-lg shadow-sm">
                            {user.points || 0} pts
                          </span>
                          <span className="text-sm text-gray-600">
                            {user.transactions?.length || 0} transactions
                          </span>
                        </div>
                        {overBudgetCategories.length > 0 && (
                          <div className="mt-2 text-xs text-red-600 flex items-center font-semibold">
                            <AlertCircle className="w-4 h-4 mr-1" />
                            Over budget in {overBudgetCategories.length} categories
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* User Details */}
            <div className="lg:col-span-2 space-y-8">
              {selectedUser ? (
                <>
                  <div className="card bg-gradient-to-br from-white via-blue-50 to-purple-50 border-0">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-xl font-bold text-blue-700 flex items-center gap-2">
                        <Users className="w-5 h-5 text-blue-400" /> User Spending & Rewards
                      </h3>
                      {loading && <Loader className="w-4 h-4 animate-spin" />}
                    </div>
                    <div className="grid grid-cols-1 gap-4 mb-6">
                      <div className="p-4 bg-blue-100 rounded-lg shadow-inner">
                        <div className="text-sm text-gray-600">Total Points</div>
                        <div className="text-2xl font-extrabold text-blue-700">
                          {selectedUser.points || 0}
                        </div>
                      </div>
                    </div>
                    <h4 className="font-semibold mb-3 text-gray-700">Individual Category Spending</h4>
                    {backendCategories.length === 0 ? (
                      <div className="text-center py-4 text-gray-500">
                        <AlertCircle className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                        <p>No categories found</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {backendCategories.map((category) => {
                          const categoryName = category.categoryName || category.name;
                          const spent = getUserSpending(selectedUser, categoryName);
                          const budget = getBudgetForCategory(selectedUser, categoryName);
                          const percentage = budget > 0 ? (spent / budget) * 100 : 0;
                          const categoryTransactions = selectedUser.transactions?.filter(
                            t => t.categoryId === category.categoryId
                          ) || [];
                          return (
                            <div
                              key={category.categoryId}
                              className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow"
                            >
                              <div className="flex justify-between items-start mb-3">
                                <div>
                                  <span className="font-semibold text-gray-800">{categoryName}</span>
                                  <div className="text-xs text-gray-500 mt-1">
                                    {categoryTransactions.length} transaction{categoryTransactions.length !== 1 ? 's' : ''}
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="text-lg font-bold text-gray-800">
                                    ₹{Math.round(spent)}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    of ₹{Math.round(budget)} budget
                                  </div>
                                </div>
                              </div>
                              {budget > 0 ? (
                                <>
                                  <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                                    <div
                                      className={`h-3 rounded-full transition-all duration-300 ${percentage > 100
                                          ? "bg-red-500 animate-pulse"
                                          : percentage > 75
                                            ? "bg-yellow-500"
                                            : "bg-green-500"
                                        }`}
                                      style={{ width: `${Math.min(percentage, 100)}%` }}
                                    />
                                  </div>
                                  <div className="flex justify-between items-center text-sm">
                                    <div className="flex items-center">
                                      {percentage > 100 ? (
                                        <span className="text-red-600 flex items-center font-semibold">
                                          <AlertCircle className="w-4 h-4 mr-1" />
                                          Over by ₹{Math.round(spent - budget)}
                                        </span>
                                      ) : percentage > 75 ? (
                                        <span className="text-yellow-600 font-semibold">
                                          {Math.round(percentage)}% used - Close to limit
                                        </span>
                                      ) : (
                                        <span className="text-green-600 font-semibold">
                                          {Math.round(percentage)}% used - Within budget
                                        </span>
                                      )}
                                    </div>
                                    {budget > spent && (
                                      <span className="text-gray-600">
                                        ₹{Math.round(budget - spent)} remaining
                                      </span>
                                    )}
                                  </div>
                                </>
                              ) : (
                                <div className="text-center py-2">
                                  <span className="text-gray-500 text-sm">No budget set for this category</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  {/* Additional User Information */}
                  <div className="card bg-gradient-to-br from-white via-gray-50 to-blue-50 border-0">
                    <h3 className="text-lg font-semibold mb-4 text-gray-700">Transaction Summary</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-gray-100 rounded-lg">
                        <div className="text-sm text-gray-600">Total Transactions</div>
                        <div className="text-xl font-bold text-gray-700">
                          {selectedUser.transactions?.length || 0}
                        </div>
                      </div>
                      <div className="p-4 bg-gray-100 rounded-lg">
                        <div className="text-sm text-gray-600">Total Spent</div>
                        <div className="text-xl font-bold text-gray-700">
                          ₹{Math.round(selectedUser.totalSpent || 0)}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="card bg-gradient-to-br from-white via-gray-50 to-blue-50 border-0 flex flex-col items-center justify-center min-h-[300px]">
                  <Users className="w-16 h-16 mb-4 text-gray-300" />
                  <p className="text-lg text-gray-500 font-semibold">
                    Select a user to view their spending and rewards details
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === "notifications" && (
          <div className="space-y-8">
            {/* Notification Settings & Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="card bg-gradient-to-tr from-white via-green-50 to-blue-50 border-0">
                <h3 className="text-xl font-bold mb-4 text-green-700 flex items-center gap-2">
                  <Bell className="w-5 h-5 text-green-400" /> Notification Settings
                </h3>
                {/* Notification Types */}
                <div className="space-y-4 mb-6">
                  <h4 className="text-sm font-medium text-gray-700">Notification Types</h4>
                  {Object.entries({
                    budgetAlerts: "Budget Alerts",
                    rewardNotifications: "Reward Notifications",
                  }).map(([key, label]) => (
                    <div key={key} className="flex items-center justify-between">
                      <span className="text-gray-700 font-semibold">{label}</span>
                      <button
                        onClick={() => toggleNotificationSetting(key)}
                        className={`transition-colors duration-200 ${notificationSettings[key]
                            ? "text-green-600 hover:text-green-800"
                            : "text-gray-400 hover:text-gray-600"
                          }`}
                      >
                        {notificationSettings[key] ? (
                          <ToggleRight className="w-7 h-7" />
                        ) : (
                          <ToggleLeft className="w-7 h-7" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
                {/* Frequency */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notification Frequency
                  </label>
                  <select
                    value={notificationSettings.frequency}
                    onChange={(e) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        frequency: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border-2 border-green-200 rounded-lg focus:ring-2 focus:ring-green-400 bg-white/80 shadow-sm"
                  >
                    <option value="immediate">Immediate</option>
                    <option value="daily">Daily Digest</option>
                    <option value="weekly">Weekly Summary</option>
                  </select>
                </div>
              </div>
              {/* Notification Stats */}
              <div className="card bg-gradient-to-tr from-white via-purple-50 to-pink-50 border-0">
                <h3 className="text-xl font-bold mb-4 text-purple-700 flex items-center gap-2">
                  <Bell className="w-5 h-5 text-purple-400" /> Notification Statistics
                </h3>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="p-4 bg-blue-100 rounded-lg text-center">
                    <div className="text-2xl font-extrabold text-blue-700">
                      {stats.total}
                    </div>
                    <div className="text-sm text-gray-600">Total Sent</div>
                  </div>
                  <div className="p-4 bg-red-100 rounded-lg text-center">
                    <div className="text-2xl font-extrabold text-red-700">
                      {stats.budgetAlerts}
                    </div>
                    <div className="text-sm text-gray-600">Budget Alerts</div>
                  </div>
                  <div className="p-4 bg-green-100 rounded-lg text-center">
                    <div className="text-2xl font-extrabold text-green-700">
                      {stats.sent}
                    </div>
                    <div className="text-sm text-gray-600">Delivered</div>
                  </div>
                  <div className="p-4 bg-purple-100 rounded-lg text-center">
                    <div className="text-2xl font-extrabold text-purple-700">
                      {stats.rewardClaimed}
                    </div>
                    <div className="text-sm text-gray-600">Reward Claimed</div>
                  </div>
                </div>
              </div>
            </div>
            {/* Notification History */}
            <div className="card bg-gradient-to-tr from-white via-blue-50 to-purple-50 border-0">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-blue-700 flex items-center gap-2">
                  <Bell className="w-5 h-5 text-blue-400" /> Notification History
                </h3>
                <button
                  onClick={fetchAllNotifications}
                  disabled={notificationsLoading}
                  className="text-sm text-blue-600 hover:text-blue-800 disabled:text-gray-400 font-semibold"
                >
                  {notificationsLoading ? 'Loading...' : '🔄 Refresh'}
                </button>
              </div>
              {notificationsLoading ? (
                <div className="text-center py-12">
                  <Loader className="w-10 h-10 mx-auto mb-3 text-gray-400 animate-spin" />
                  <p className="text-gray-500">Loading notifications...</p>
                </div>
              ) : dbNotifications.length === 0 ? (
                <div className="text-center py-12 text-gray-500 flex flex-col items-center">
                  <Bell className="w-16 h-16 mb-4 text-gray-300" />
                  <p className="text-lg font-semibold">No notifications found in database.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full rounded-xl overflow-hidden shadow-md">
                    <thead>
                      <tr className="border-b bg-gradient-to-r from-blue-100 via-purple-100 to-pink-100">
                        <th className="py-3 px-4 text-base font-semibold text-gray-700">Date</th>
                        <th className="py-3 px-4 text-base font-semibold text-gray-700">Type</th>
                        <th className="py-3 px-4 text-base font-semibold text-gray-700">User</th>
                        <th className="py-3 px-4 text-base font-semibold text-gray-700">Category</th>
                        <th className="py-3 px-4 text-base font-semibold text-gray-700">Message</th>
                        <th className="py-3 px-4 text-base font-semibold text-gray-700">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getCurrentPageNotifications().map((notification) => (
                        <tr key={notification.id} className="border-b hover:bg-blue-50/40 transition-colors">
                          <td className="py-3 px-4 text-sm">{notification.date}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`text-xs px-2 py-1 rounded font-semibold shadow-sm ${notification.type === "BUDGET_ALERT"
                                  ? "bg-red-100 text-red-700"
                                  : notification.type === "BUDGET_WARNING"
                                    ? "bg-yellow-100 text-yellow-700"
                                    : notification.type === "REWARD_EARNED"
                                      ? "bg-green-100 text-green-700"
                                      : notification.type === "WEEKLY_REPORT"
                                        ? "bg-blue-100 text-blue-700"
                                        : "bg-gray-100 text-gray-700"
                                }`}
                            >
                              {notification.type.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-sm">{notification.user}</td>
                          <td className="py-3 px-4 text-sm">{notification.category}</td>
                          <td className="py-3 px-4 text-sm max-w-xs truncate" title={notification.message}>
                            {notification.message}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`text-xs px-2 py-1 rounded font-semibold shadow-sm ${notification.status === "Sent"
                                  ? "bg-green-100 text-green-700"
                                  : notification.status === "Pending"
                                    ? "bg-yellow-100 text-yellow-700"
                                    : "bg-red-100 text-red-700"
                                }`}
                            >
                              {notification.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {/* Pagination */}
                  {dbNotifications.length > notificationsPerPage && (
                    <div className="mt-4 flex justify-between items-center">
                      <div className="text-sm text-gray-500">
                        Showing {((currentPage - 1) * notificationsPerPage) + 1} to {Math.min(currentPage * notificationsPerPage, dbNotifications.length)} of {dbNotifications.length} notifications
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                          disabled={currentPage === 1}
                          className="px-3 py-1 text-sm border rounded disabled:bg-gray-100 disabled:text-gray-400 hover:bg-gray-50 font-semibold"
                        >
                          Previous
                        </button>
                        <span className="px-3 py-1 text-sm">
                          Page {currentPage} of {Math.ceil(dbNotifications.length / notificationsPerPage)}
                        </span>
                        <button
                          onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(dbNotifications.length / notificationsPerPage)))}
                          disabled={currentPage === Math.ceil(dbNotifications.length / notificationsPerPage)}
                          className="px-3 py-1 text-sm border rounded disabled:bg-gray-100 disabled:text-gray-400 hover:bg-gray-50 font-semibold"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Rewards Management Tab */}
        {activeTab === "rewards" && <Rewards />}
        {/* Features Tab */}
        {activeTab === "features" && (
          <Features
            activeTab={activeTab}
            budgetFeatures={budgetFeatures}
            setBudgetFeatures={setBudgetFeatures}
            allUsers={allUsers}
            availableRewards={availableRewards}
            categories={categories}
          />
        )}
      </div>
    </div>
  );
}
