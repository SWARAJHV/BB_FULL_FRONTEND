import React, { useState } from "react";
import FeatureCard from "./FeatureCard";
import { CreditCard, PieChart, Calendar, Gift, FileText, Lock, Layers, Shield } from "lucide-react"; // <-- Shield added

/**
 * Creates tabs for the major use-cases (derived from your BRD).
 * Tabs: Transfers, Budgeting, Bills & Scheduling, Investments, Property, Insurance, TaxWise, Digital Locker, Rewards
 *
 * Descriptions come from the PDF (project overview + use-cases).
 */
const FEATURES = [
  {
    id: "transfers",
    title: "Digital Money Transfers",
    icon: <CreditCard className="w-5 h-5 text-purple-600" />,
    desc:
      "Make UPI payments and bank transfers from the app. Support for multiple rails (UPI, NEFT/RTGS/IMPS) plus transaction history and receipts.",
    note: "Rewards for payments and transaction-based incentives.",
  },
  {
    id: "budget",
    title: "Cost Control & Budgeting",
    icon: <PieChart className="w-5 h-5 text-purple-600" />,
    desc:
      "Create budgets per category, track spending in real time and earn rewards for staying within limits. Alerts when you exceed planned budgets.",
    note: "Auto-suggest budgets based on historical spending.",
  },
  {
    id: "bills",
    title: "Timed Payments & Scheduling",
    icon: <Calendar className="w-5 h-5 text-purple-600" />,
    desc:
      "Schedule recurring bill payments (rent, utilities, cards), receive reminders and get rewarded for on-time payments.",
    note: "Calendar view + payment history.",
  },
  {
    id: "invest",
    title: "Capital Companion",
    icon: <Layers className="w-5 h-5 text-purple-600" />,
    desc:
      "Link and track investment accounts, set goals and view portfolio performance. Earn rewards for hitting targets.",
    note: "Charts and performance reports for investments.",
  },
  {
    id: "property",
    title: "Property Payment Pro",
    icon: <FileText className="w-5 h-5 text-purple-600" />,
    desc:
      "Manage property-related payments (rent, maintenance) and integrate with property management systems.",
    note: "Transaction tracking and partner integrations.",
  },
  {
    id: "insurance",
    title: "Insurance Payment Management",
    icon: <Shield className="w-5 h-5 text-purple-600" />, // now defined
    desc:
      "Integrate with insurance APIs to manage premiums and get reminders. Rewards for timely insurance payments.",
    note: "Support for policy details and history.",
  },
  {
    id: "tax",
    title: "Tax Wise — Calculator & Reminders",
    icon: <FileText className="w-5 h-5 text-purple-600" />,
    desc:
      "Link tax accounts, estimate liability using the built-in calculator and get reminders for upcoming tax payments.",
    note: "Tax calculator and schedule alerts.",
  },
  {
    id: "locker",
    title: "Digital Locker",
    icon: <Lock className="w-5 h-5 text-purple-600" />,
    desc:
      "Securely store financial documents (statements, receipts). Auto-upload from linked accounts plus manual uploads and search.",
    note: "Encryption and access controls.",
  },
  {
    id: "rewards",
    title: "Rewards & Redemption",
    icon: <Gift className="w-5 h-5 text-purple-600" />,
    desc:
      "Earn points for payments, savings and meeting goals. Redeem for gift cards, cashback or partner discounts.",
    note: "Points dashboard and redemption flow.",
  },
];

export default function FeaturesTabs() {
  const [active, setActive] = useState("transfers");

  const activeFeature = FEATURES.find((f) => f.id === active) || FEATURES[0];

  return (
    <section id="features" className="my-8">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Tabs */}
        <aside className="w-full md:w-64 sticky top-24 self-start">
          <div className="bg-white border rounded-2xl p-3 shadow-sm">
            <div className="space-y-2">
              {FEATURES.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setActive(f.id)}
                  className={`w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg transition ${
                    f.id === active ? "bg-purple-50 text-purple-700" : "text-purple-600 hover:bg-purple-50/50"
                  }`}
                >
                  <span className="w-9 h-9 rounded-md flex items-center justify-center" style={{ background: f.id === active ? "rgba(124,58,237,0.08)" : "transparent" }}>
                    {f.icon}
                  </span>
                  <span className="truncate">{f.title}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Detail area */}
        <div className="flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Show active as a large card */}
            <FeatureCard
              title={activeFeature.title}
              icon={activeFeature.icon}
              description={activeFeature.desc}
              note={activeFeature.note}
            />
            {/* Show next two features as supporting cards */}
            {FEATURES.filter((f) => f.id !== active).slice(0, 3).map((f) => (
              <FeatureCard key={f.id} title={f.title} icon={f.icon} description={f.desc} note={f.note} />
            ))}
          </div>

          {/* optional extended text pulled from BRD */}
          <div className="mt-6 bg-white border rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-purple-700">Why BudgetBounty?</h3>
            <p className="mt-2 text-sm text-purple-600">
              BudgetBounty is built to combine everyday money flows with reward incentives — from UPI and bank transfers to budgeting,
              tax reminders and document management. It focuses on security, cross-platform compatibility, and integrations with financial
              partners to drive adoption and partner-led rewards.{" "}
            </p>
            <div className="mt-4 text-xs text-purple-500">Content derived from project BRD and use-cases.</div>
          </div>
        </div>
      </div>
    </section>
  );
}
