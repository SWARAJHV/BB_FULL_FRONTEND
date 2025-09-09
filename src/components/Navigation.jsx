import React, { useState } from "react";
import { Button } from "./ui/button";
import {
  LayoutDashboard,
  Calculator,
  CreditCard,
  Bell,
  Gift,
  User,
} from "lucide-react";

const Navigation = ({ navigate, activePage }) => {
  const [error, setError] = useState(""); // For error messages

  const navItems = [
    { name: "Dashboard", path: "dashboard", icon: LayoutDashboard },
    { name: "Pay Taxes", path: "pay", icon: CreditCard },
    { name: "Calculator", path: "calculator", icon: Calculator },
    { name: "Reminders", path: "reminders", icon: Bell },
    { name: "Rewards", path: "rewards", icon: Gift },
  ];

  // Safe navigation handler
  const handleNavigation = (path) => {
    const validPaths = navItems.map((item) => item.path);

    if (!validPaths.includes(path)) {
      setError("⚠️ Invalid navigation path selected!");
      return;
    }

    setError(""); // clear old errors
    navigate(path);
  };

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-40 mt-5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div
            className="flex-shrink-0 cursor-pointer"
            onClick={() => handleNavigation("dashboard")}
          >
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">T</span>
              </div>
              <span className="ml-2 text-xl font-semibold text-gray-900">
                Taxwise
              </span>
            </div>
          </div>

          {/* Nav Items */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              {navItems.map((item) => (
                <a
                  key={item.name}
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigation(item.path);
                  }}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activePage === item.path
                      ? "bg-purple-100 text-purple-700"
                      : "text-gray-500 hover:text-purple-600 hover:bg-purple-50"
                  }`}
                >
                  {item.name}
                </a>
              ))}
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-4">
            <Button variant="primary">Sign In</Button>
            <div className="w-9 h-9 bg-gray-200 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-gray-600" />
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mt-2 text-red-600 text-sm font-medium text-center">
            {error}
          </div>
        )}
      </div>
    </nav> 
  );
};

export default Navigation;
