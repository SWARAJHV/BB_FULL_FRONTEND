// === TaxWiseDashboard.jsx ===
import React, { useEffect, useMemo, useState } from "react";
import { Card } from "./ui/Card";
import {User,Calculator,CreditCard,Bell,Gift,ArrowRight,} from "lucide-react";
import { Button } from "./ui/button";
import { apiFetch } from "../api/fetcher";
import { Link } from "react-router-dom";
/* ---------------- helpers ---------------- */
//Rupee Formatter
const fmtINR = (n) =>
  (Number(n) || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

//Date Formatter
const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

// Map backend reminderType to a title and a visual variant
const mapReminder = ({ reminderType, daysLeft }) => {
  if (reminderType === "due-today") {
    return { variant: "critical", title: "Advance Tax due today" };
  }
  if (reminderType === "7-days-before") {
    return {
      variant: "warn",
      title: `Advance Tax due in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`,
    };
  }
  // 30-days-before (or anything else)
  return {
    variant: "info",
    title: `Upcoming Advance Tax in ${daysLeft} days`,
  };
};

// unique key per reminder so dismiss sticks only for that item
const dismissedKey = (p) =>
  `reminder_dismissed_${p?.reminderType}_${String(p?.dueDate).slice(0, 10)}`;

/* ---------------- top-centered toast component ---------------- */
function DashboardToast({
  open,
  variant = "info", // info | warn | critical
  title,
  description,
  onPay,
  onSnooze,
  onClose,
}) {
  if (!open) return null;

  const tone = {
    info: "bg-indigo-50 border-indigo-200 text-indigo-900",
    warn: "bg-amber-50 border-amber-200 text-amber-900",
    critical: "bg-rose-50 border-rose-200 text-rose-900",
  }[variant];

  return (
    <div className="fixed inset-0 z-[60] pointer-events-none">
      {/* Top-center container */}
      <div className="pointer-events-none absolute top-6 left-1/2 -translate-x-1/2 w-full px-4 flex justify-center">
        <div
          className={`pointer-events-auto max-w-xl w-full rounded-xl border shadow-md ${tone}`}
        >
          <div className="p-4 md:p-5">
            <div className="text-sm font-semibold">{title}</div>
            {description && (
              <div className="mt-1 text-sm opacity-90">{description}</div>
            )}

            <div className="mt-3 flex items-center gap-3">
              <Button onClick={onPay}>Pay Now</Button>
              <Button variant="secondary" onClick={onSnooze}>
                Snooze
              </Button>
              <Button variant="ghost" onClick={onClose}>
                Dismiss
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- main component ---------------- */
const TaxWiseDashboard = ({ userId, navigate, setUserData,setTaxReminder }) => {
  // existing state
  const [hasSalaryInfo, setHasSalaryInfo] = useState(false);
  const [rewards, setRewards] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [points,setPoints] = useState(0);
  const [currentUser,setCurrentUser] = useState(null);
  // const [row, setRow] = useState([]);

  // new: popup + toast state
  const [popup, setPopup] = useState(null);
  const [toastOpen, setToastOpen] = useState(false);

  const API = import.meta.env.VITE_API_BASE || "http://localhost:8080";

  // new: fetched quarterly tax reminders
  useEffect(() => {
    // let alive = true;
    (async () => {
      try {
        // setLoading(true);
        console.log("--------------------Inside Use Effect--------------------");
        // setErr("");)
        const res = await apiFetch(`/tax/quarter/${userId}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setTaxReminder(Array.isArray(data) ? data : []);
        setReminders(Array.isArray(data) ? data : []);
        console.log("--------------------Fetched Data--------------------",row);
        // console.log(row);
      } catch (e) {
        // setErr(e.message || "Failed to load reminders");
      } finally {
        // setLoading(false);
      }
    })();
    // return () => {
    //   alive = false;
    // };
  }, [userId]);


  // ---- fetch salary + mock tiles (unchanged) ----
  useEffect(() => {
    const fetchDashboardData = async () => {
      console.log("Fetching dashboard data for user:", userId);
      if (!userId) {
        console.error(
          "User ID is not available. Cannot fetch dashboard details."
        );
        setIsLoading(false);
        return;
      }

      try {
        const salaryResponse = await apiFetch(
          `/taxAccount/get?userId=${userId}`
        );
        const salaryData = await salaryResponse.json();
        console.log("Fetched salary data:", salaryData);

        if (salaryResponse.status === 200) setUserData(salaryData);

        if (
          salaryData?.incomeDetails != null &&
          salaryData?.deductionsDetails != null
        ) {
          setHasSalaryInfo(true);
        } else {
          setHasSalaryInfo(false);
        }
        const user = await fetch(`${API}/api/users`);
        const userData = await user.json();
        const fetchedUser = userData.filter((u) => u.userId === userId);
        console.log("Fetched user data:", fetchedUser);
        setCurrentUser(fetchedUser[0]);
        console.log("Current user data:", currentUser);
        setPoints(fetchedUser[0]?.points || 0);

        // mock rewards
        setRewards([
          {
            id: 1,
            title: "On-time Payment Bonus",
            description: "Earned for paying Q3 advance tax on time",
            points: 500,
            date: "2024-12-15",
            type: "payment",
          },
          {
            id: 2,
            title: "Early Filing Reward",
            description: "Bonus for filing ITR before due date",
            points: 300,
            date: "2024-07-20",
            type: "filing",
          },
          {
            id: 3,
            title: "Tax Efficiency Badge",
            description: "Achieved 85% tax efficiency score",
            points: 250,
            date: "2024-11-10",
            type: "achievement",
          },
        ]);

        // // mock reminders for tile
        // setReminders([
        //   {
        //     id: 1,
        //     title: "Q4 Advance Tax Payment",
        //     description: "Pay advance tax for Q4 2024-25",
        //     dueDate: "2025-03-15",
        //     amount: 45000,
        //     type: "payment",
        //     status: "active",
        //   },
        //   {
        //     id: 2,
        //     title: "ITR Filing Reminder",
        //     description: "File income tax return for FY 2023-24",
        //     dueDate: "2025-07-31",
        //     amount: 0,
        //     type: "filing",
        //     status: "active",
        //   },
        //   {
        //     id: 3,
        //     title: "Q1 Advance Tax Payment",
        //     description: "Pay advance tax for Q1 2025-26",
        //     dueDate: "2025-06-15",
        //     amount: 42000,
        //     type: "payment",
        //     status: "active",
        //   },
        // ]);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setHasSalaryInfo(false);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [userId, setUserData]);

  // ---- fetch popup reminder (top-centered toast) ----
  useEffect(() => {
    if (!userId) return;

    const base = import.meta.env?.VITE_API_BASE || "http://localhost:8080";
    const url = `/tax/popup/${encodeURIComponent(userId)}`;

    (async () => {
      try {
        const r = await apiFetch(url);
        const data = await r.json();
        console.log("Fetched popup data:", data);
        if (data.amount === null) {
          // no popup from backend; optionally show mock if enabled
          if (
            import.meta.env.DEV &&
            import.meta.env.VITE_SHOW_MOCK_TOAST === "1"
          ) {
            const mock = {
              dueDate: new Date(
                Date.now() + 6 * 24 * 60 * 60 * 1000
              ).toISOString(),
              amount: 105000,
              reminderType: "7-days-before",
              daysLeft: 6,
            };
            if (!sessionStorage.getItem(dismissedKey(mock))) {
              setPopup(mock);
              setToastOpen(true);
            }
          }
          return;
        }
        if (!r.ok) return;

        // const data = await r.json();
        if (data && !sessionStorage.getItem(dismissedKey(data))) {
          setPopup(data);
          setToastOpen(true);
        }
      } catch (e) {
        console.warn("Popup fetch failed:", e);
        // Optional dev fallback
        if (
          import.meta.env.DEV &&
          import.meta.env.VITE_SHOW_MOCK_TOAST === "1"
        ) {
          const mock = {
            dueDate: new Date(
              Date.now() + 6 * 24 * 60 * 60 * 1000
            ).toISOString(),
            amount: 105000,
            reminderType: "7-days-before",
            daysLeft: 6,
          };
          if (!sessionStorage.getItem(dismissedKey(mock))) {
            setPopup(mock);
            setToastOpen(true);
          }
        }
      }
    })();
  }, [userId]);

  console.log("-------------------------------------",reminders)

  // build toast UI from popup
  const toastUI = useMemo(() => {
    if (!popup) return null;
    const { variant, title } = mapReminder(popup);
    return {
      variant,
      title,
      description: `Due ${fmtDate(popup.dueDate)} · ${fmtINR(popup.amount)}`,
    };
  }, [popup]);

  const closeToast = () => {
    if (popup) {
      sessionStorage.setItem(dismissedKey(popup), "1");
    }
    setToastOpen(false);
  };
  const snoozeToast = () => closeToast();

  // points
  const totalPoints = rewards.reduce((t, r) => t + (r.points || 0), 0);

  /* ---------------- loading view (unchanged) ---------------- */
  if (isLoading) {
    return (
      <div>
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-1">
              Welcome to Taxwise
            </h1>
            <p className="text-gray-600">
              Manage your taxes with ease and confidence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <User className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {hasSalaryInfo ? "Update Account" : " LinkAccount"}
                </h3>
                <p className="text-gray-600 mb-4 text-sm">
                  {hasSalaryInfo
                    ? "Keep your salary and deduction details up-to-date."
                    : "Connect your salary info to get started."}
                </p>
              </div>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("account-management");
                }}
                className="font-semibold text-purple-600 hover:text-purple-700 flex items-center mt-4"
              >
                {hasSalaryInfo ? "Update Details" : "Get Started"}{" "}
                <ArrowRight className="w-4 h-4 ml-1" />
              </a>
            </Card>

            <Card className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Calculator className="w-6 h-6 text-green-600" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Tax Calculator
                </h3>
                <p className="text-gray-600 mb-4 text-sm">
                  Simulate your tax liability under different regimes.
                </p>
              </div>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("calculator");
                }}
                className="font-semibold text-green-600 hover:text-green-700 flex items-center mt-4"
              >
                Calculate Now <ArrowRight className="w-4 h-4 ml-1" />
              </a>
            </Card>

            <Card className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-red-500" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Pay Taxes
                </h3>
                <p className="text-gray-600 mb-4 text-sm">
                  View and pay your upcoming tax liabilities.
                </p>
              </div>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("reminders");
                }}
                className="font-semibold text-red-500 hover:text-red-600 flex items-center mt-4"
              >
                Pay Now <ArrowRight className="w-4 h-4 ml-1" />
              </a>
            </Card>

            <Card className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Bell className="w-6 h-6 text-orange-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Tax Reminders
                  </h3>
                </div>
                <div className="space-y-3 mt-4">
                  {reminders.length>0 ? 
                    (reminders.slice(0, 2).map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between text-sm"
                    >
                      <p className="text-gray-700">Advance Tax</p>
                      <p className="font-medium text-gray-500">{fmtDate(r.quarterDueDate)}</p>
                    </div>
                    )))
                    :
                    (<div>
                      <p className="text-gray-700">No Reminders</p>
                    </div>)
                  }
                </div>
              </div>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("reminders");
                }}
                className="text-sm font-medium text-orange-600 hover:text-orange-700 mt-4 inline-block"
              >
                View All Reminders
              </a>
            </Card>

            <Card className="p-6 flex flex-col justify-between col-span-1 md:col-span-2 lg:col-span-1">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <Gift className="w-6 h-6 text-indigo-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Tax Rewards
                  </h3>
                </div>
                <div className="flex items-baseline gap-4 mt-4">
                  <p className="text-4xl font-bold text-indigo-600">
                    {points}
                  </p>
                  <p className="text-gray-500">Total Points</p>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-indigo-400 to-purple-500 h-2.5 rounded-full"
                    style={{
                      width: `${Math.min(100, (totalPoints / 1000) * 100)}%`,
                    }}
                  ></div>
                </div>
              </div>
              <Link
                // href="#"
                // onClick={(e) => {
                //   e.preventDefault();
                //   navigate("rewards");
                // }}
                to="/rewards"
                className="text-sm font-medium text-indigo-600 hover:text-indigo-700 mt-4 inline-block"
              >
                View All Rewards
              </Link>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- main view (unchanged) + toast ---------------- */
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Top-centered toast */}
      {toastUI && (
        <DashboardToast
          open={toastOpen}
          variant={toastUI.variant}
          title={toastUI.title}
          description={toastUI.description}
          onPay={() => navigate("pay")}
          onSnooze={snoozeToast}
          onClose={closeToast}
        />
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">
          Welcome to Taxwise
        </h1>
        <p className="text-gray-600">
          Manage your taxes with ease and confidence.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <User className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {hasSalaryInfo ? "Update Account" : "Link Account"}
            </h3>
            <p className="text-gray-600 mb-4 text-sm">
              {hasSalaryInfo
                ? "Keep your salary and deduction details up-to-date."
                : "Connect your salary info to get started."}
            </p>
          </div>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              navigate("account-management");
            }}
            className="font-semibold text-purple-600 hover:text-purple-700 flex items-center mt-4"
          >
            {hasSalaryInfo ? "Update Details" : "Get Started"}{" "}
            <ArrowRight className="w-4 h-4 ml-1" />
          </a>
        </Card>

        <Card className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Calculator className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Tax Calculator
            </h3>
            <p className="text-gray-600 mb-4 text-sm">
              Simulate your tax liability under different regimes.
            </p>
          </div>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              navigate("calculator");
            }}
            className="font-semibold text-green-600 hover:text-green-700 flex items-center mt-4"
          >
            Calculate Now <ArrowRight className="w-4 h-4 ml-1" />
          </a>
        </Card>

        <Card className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-red-500" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Pay Taxes
            </h3>
            <p className="text-gray-600 mb-4 text-sm">
              View and pay your upcoming tax liabilities.
            </p>
          </div>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              navigate("reminders");
            }}
            className="font-semibold text-red-500 hover:text-red-600 flex items-center mt-4"
          >
            Pay Now <ArrowRight className="w-4 h-4 ml-1" />
          </a>
        </Card>

        <Card className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Bell className="w-6 h-6 text-orange-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Tax Reminders
              </h3>
            </div>
            <div className="space-y-3 mt-4">
              {reminders.length>0 ? 
                (reminders.slice(0, 2).map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between text-sm"
                >
                  <p className="text-gray-700">Advance Tax</p>
                  <p className="font-medium text-gray-500">{fmtDate(r.quarterDueDate)}</p>
                </div>
                )))
                :
                (<div>
                  <p className="text-gray-700">No Reminders</p>
                </div>)
              }
            </div>
          </div>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              navigate("reminders");
            }}
            className="text-sm font-medium text-orange-600 hover:text-orange-700 mt-4 inline-block"
          >
            View All Reminders
          </a>
        </Card>

        <Card className="p-6 flex flex-col justify-between col-span-1 md:col-span-2 lg:col-span-1">
          <div>
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                <Gift className="w-6 h-6 text-indigo-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Tax Rewards
              </h3>
            </div>
            <div className="flex items-baseline gap-4 mt-4">
              <p className="text-4xl font-bold text-indigo-600">
                {points}
              </p>
              <p className="text-gray-500">Total Points</p>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4 overflow-hidden">
              <div
                className="bg-gradient-to-r from-indigo-400 to-purple-500 h-2.5 rounded-full"
                style={{
                  width: `${Math.min(100, (totalPoints / 1000) * 100)}%`,
                }}
              ></div>
            </div>
          </div>
          <Link
            // href="#"
            // onClick={(e) => {
            //   e.preventDefault();
            //   // navigate("rewards");

            // }}
            to="/rewards"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700 mt-4 inline-block"
          >
            View All Rewards
          </Link>
        </Card>
      </div>
    </div>
  );
};

export default TaxWiseDashboard;