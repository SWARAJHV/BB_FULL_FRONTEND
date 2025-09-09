import React from "react";
import { DollarSign, Award, Loader2 } from "lucide-react";


// Navigation component
export default function Navigation({
  currentView,
  setCurrentView,
  user = {},
  userLoading = false,
  adminMode,
  setAdminMode,
}) {
  // Labels for nav items
  const getLabel = (view) => {
    const labels = {
      budget: "Budget Tracker",
      rewards: "Rewards Center",
      reports: "Reports",
      admin: "Admin",
    };
    return labels[view] || view.charAt(0).toUpperCase() + view.slice(1);
  };

  // Nav items (dynamic list)
  const navItems = ["budget", "rewards", "reports"];

  // Button styles
  const navButtonClasses = (view, activeClasses, inactiveClasses) =>
    `px-4 py-2 rounded-lg font-medium transition-colors ${
      currentView === view ? activeClasses : inactiveClasses
    }`;

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left side - Brand & Navigation */}
        <div className="flex items-center space-x-8">
          {/* Logo + Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">BudgetBounty</h1>
          </div>

          {/* Navigation */}
          <nav className="flex space-x-6">
            {!adminMode && navItems.map((view) => (
              <button
                key={view}
                onClick={() => setCurrentView(view)}
                className={navButtonClasses(
                  view,
                  "bg-purple-100 text-purple-700",
                  "text-gray-600 hover:text-gray-900"
                )}
              >
                {getLabel(view)}
              </button>
            ))}

            {adminMode && (
              <button
                onClick={() => setCurrentView("admin")}
                className={navButtonClasses(
                  "admin",
                  "bg-red-100 text-red-700",
                  "text-gray-600 hover:text-gray-900"
                )}
              >
                {getLabel("admin")}
              </button>
            )}
          </nav>
        </div>

        {/* Right side - Points & Admin/ User toggle */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-yellow-100 px-3 py-2 rounded-lg">
            <Award className="w-5 h-5 text-yellow-600" />
            <span className="font-semibold text-yellow-800">
              {userLoading ? (
                <div className="flex items-center space-x-1">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading...</span>
                </div>
              ) : (
                `${user.points ?? 0} Points`
              )}
            </span>
          </div>

          <button
            onClick={() => setAdminMode(!adminMode)}
            className="px-3 py-2 bg-gray-100 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-200"
          >
            {adminMode ? "User Mode" : "Admin Mode"}
          </button>
        </div>
      </div>
    </header>
  );
}
