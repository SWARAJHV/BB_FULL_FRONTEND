// src/App1.jsx
import { useEffect, useState } from "react";
import useSessionUser from "./hooks/useSessionUser";
import TaxWiseDashboard from "./components/TaxWiseDashboard";
import PayTaxes from "./components/PayTaxes";
import TaxCalculator from "./components/TaxCalculator";
import ViewAllReminders from "./components/ViewAllReminders";
import ViewAllRewards from "./components/ViewAllRewards";
import AccountManagement from "./components/AccountManagement";
import {
  LayoutGrid,
  CreditCard,
  Calculator as CalcIcon,
  Bell,
  Gift,
  User,
  LogIn,
} from "lucide-react";
import "./App.css";
import Navbar from "./components/Navbar";

const NAV_WIDTH_OPEN = 300;
const NAV_WIDTH_COLLAPSED = 76;

function App1() {
  // ✅ All hooks at the top, unconditionally
  const { user, loading, isAuthed } = useSessionUser(); // returns { userId } when logged in
  const userId = user?.userId ?? null;
  console.log(userId)
  const [userData, setUserData] = useState({});
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [taxReminder, setTaxReminder] = useState([]);

  // ✅ Redirect done in an effect, not in render (keeps hook order stable)
  useEffect(() => {
    if (!loading && !isAuthed) {
      window.location.replace("/login");
    }
  }, [loading, isAuthed]);

  const navigate = (page) => setCurrentPage(page);
  const toggleSidebar = () => setIsSidebarOpen((s) => !s);

  // Loaders / unauth states as plain render branches AFTER hooks are declared
  if (loading) return <div style={{ padding: 24 }}>Checking session…</div>;
  if (!isAuthed) return null; // effect above will redirect

  // Helper that ONLY returns JSX (no hooks inside!)
  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return (
          <TaxWiseDashboard
            userId={userId}
            setUserData={setUserData}
            navigate={navigate}
            setTaxReminder={setTaxReminder}
          />
        );
      case "account-management":
        return (
          <AccountManagement
            userData={userData}
            setUserData={setUserData}
            navigate={navigate}
          />
        );
      case "pay":
        return <PayTaxes userData={userData} navigate={navigate} />;
      case "calculator":
        return <TaxCalculator userData={userData} navigate={navigate} />;
      case "reminders":
        return (
          <ViewAllReminders
            userId={userId}
            userData={userData}
            navigate={navigate}
            row={taxReminder}
          />
        );
      case "rewards":
        return <ViewAllRewards userData={userData} navigate={navigate} />;
      default:
        return (
          <TaxWiseDashboard
            userId={userId}
            setUserData={setUserData}
            navigate={navigate}
          />
        );
    }
  };

  return (
    <>
    <Navbar />
    <div className="min-h-screen bg-gray-50">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className="bg-white border-r shadow-sm flex flex-col transition-all duration-300 ease-in-out"
          style={{ width: isSidebarOpen ? NAV_WIDTH_OPEN : NAV_WIDTH_COLLAPSED }}
        >
          <div className="px-3 pt-4 pb-3">
            <button
              onClick={toggleSidebar}
              className="group flex items-center gap-3 w-full"
              aria-label="Toggle sidebar"
              title="Toggle sidebar"
            >
              <div className="shrink-0 w-9 h-9 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 flex items-center justify-center shadow text-white font-bold">
                T
              </div>
              {isSidebarOpen && (
                <div className="flex-1 min-w-0">
                  <div className="text-lg font-semibold text-gray-900 leading-none">
                    Taxwise
                  </div>
                  <div className="mt-0.5 text-[11px] text-gray-500">
                    Manage your taxes
                  </div>
                </div>
              )}
            </button>
          </div>

          <nav className="mt-2 px-2 space-y-1">
            <SidebarLink
              isOpen={isSidebarOpen}
              active={currentPage === "dashboard"}
              icon={<LayoutGrid className="h-5 w-5" />}
              label="Dashboard"
              onClick={() => navigate("dashboard")}
            />
            <SidebarLink
              isOpen={isSidebarOpen}
              active={currentPage === "pay"}
              icon={<CreditCard className="h-5 w-5" />}
              label="Pay Taxes"
              onClick={() => navigate("pay")}
            />
            <SidebarLink
              isOpen={isSidebarOpen}
              active={currentPage === "calculator"}
              icon={<CalcIcon className="h-5 w-5" />}
              label="Calculator"
              onClick={() => navigate("calculator")}
            />
            <SidebarLink
              isOpen={isSidebarOpen}
              active={currentPage === "reminders"}
              icon={<Bell className="h-5 w-5" />}
              label="Reminders"
              onClick={() => navigate("reminders")}
            />
            <SidebarLink
              isOpen={isSidebarOpen}
              active={currentPage === "rewards"}
              icon={<Gift className="h-5 w-5" />}
              label="Rewards"
              onClick={() => navigate("rewards")}
            />
          </nav>

          <div className="flex-1" />

          <div className="px-3 pb-4">
            <div className={isSidebarOpen ? "flex items-center gap-3" : "flex justify-center"}>
              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600">
                <User className="w-4 h-4" />
              </div>
              {isSidebarOpen && (
                <div className="min-w-0">
                  <div className="text-sm font-medium text-gray-800">
                    {user?.name || "You"}
                  </div>
                  <div className="text-xs text-gray-500">
                    {user?.email || ""}
                  </div>
                </div>
              )}
            </div>

            {isSidebarOpen ? (
              <button
                className="mt-3 w-full h-11 rounded-lg bg-purple-600 text-white font-semibold hover:bg-purple-700 transition"
                onClick={() => alert("Demo: Sign Out")}
              >
                Sign Out
              </button>
            ) : (
              <div className="mt-3 flex justify-center">
                <button
                  className="w-11 h-11 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow hover:opacity-95 transition"
                  onClick={() => alert("Demo: Sign Out")}
                  aria-label="Sign Out"
                  title="Sign Out"
                >
                  <LogIn className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Main content */}
        <main
          className="transition-all duration-300 ease-in-out"
          style={{
            width: `calc(100% - ${isSidebarOpen ? NAV_WIDTH_OPEN : NAV_WIDTH_COLLAPSED}px)`,
          }}
        >
          <div className={isSidebarOpen ? "p-6 lg:p-8" : "p-6 lg:p-8 max-w-6xl mx-auto"}>
            {renderPage()}
          </div>
        </main>
      </div>
    </div>
    </>
  );
}

function SidebarLink({ isOpen, active, icon, label, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 transition-colors
        ${active ? "bg-purple-50 text-purple-700" : "text-gray-600 hover:bg-gray-100"}`}
      title={!isOpen ? label : undefined}
      aria-label={label}
    >
      <span className="shrink-0">{icon}</span>
      {isOpen && <span className="truncate">{label}</span>}
    </button>
  );
}

export default App1;
