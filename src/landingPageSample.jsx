import React, { useState } from "react";
import { Menu, X, LayoutGrid, Star, Shield, Smartphone, CreditCard, TrendingUp, FileText, Bell, Gift, ChevronRight, ChevronDown, Users, DollarSign, Award } from "lucide-react";

function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header
      className="w-full border-b fixed top-0 z-50"
      role="banner"
      style={{
        background: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(10px)",
        borderColor: "rgba(99, 102, 241, 0.08)",
      }}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-3 lg:px-3.5">
        <div className="flex items-center justify-between py-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div
              className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center font-bold text-white"
              aria-hidden="true"
              style={{
                background: "linear-gradient(90deg,#8b5cf6,#7c3aed)",
                boxShadow: "0 8px 22px rgba(124, 58, 237, 0.12)",
              }}
            >
              BB
            </div>

            <div className="min-w-0">
              <div
                className="truncate font-semibold"
                style={{
                  color: "#4c1d95",
                  fontSize: "clamp(1rem, 2.5vw, 1.125rem)",
                }}
              >
                Budget Bounty
              </div>
              <div
                className="truncate"
                style={{
                  color: "#6b7280",
                  fontSize: "clamp(0.75rem, 1.6vw, 0.8125rem)",
                  fontWeight: "bold",
                }}
              >
                Manage your expenses
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-2 ml-4" role="navigation" aria-label="Main">
            <NavLink label="Digital Payments" />
            <NavLink label="Budget Control" />
            <NavLink label="Bill Scheduling" />
            <NavLink label="Investment Track" />
            <NavLink label="Reward System" />
          </nav>

          <div className="flex items-center gap-2 ml-4">
            <div className="md:hidden">
              <button
                onClick={() => setOpen((s) => !s)}
                aria-expanded={open}
                aria-label={open ? "Close menu" : "Open menu"}
                className="p-2 rounded-md focus:outline-none focus-visible:ring"
                style={{ color: "#4c1d95" }}
              >
                {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

            <div className="hidden sm:flex">
              <button
                className="p-2 rounded-md focus:outline-none focus-visible:ring"
                title="App overview"
                aria-label="App overview"
                style={{
                  color: "#4c1d95",
                  background: "white",
                }}
              >
                <LayoutGrid className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {open && (
        <div
          className="md:hidden border-t"
          style={{ borderColor: "rgba(99, 102, 241, 0.06)", background: "white" }}
        >
          <div className="px-3 pt-2 pb-4 space-y-1">
            <MobileNavLink label="Digital Payments" />
            <MobileNavLink label="Budget Control" />
            <MobileNavLink label="Bill Scheduling" />
            <MobileNavLink label="Investment Track" />
            <MobileNavLink label="Reward System" />
          </div>
        </div>
      )}
    </header>
  );
}

function NavLink({ label }) {
  return (
    <a
      href="#"
      className="inline-flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors"
      title={label}
      style={{ color: "#5b21b6" }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(124,58,237,0.06)")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      <span className="truncate">{label}</span>
    </a>
  );
}

function MobileNavLink({ label }) {
  return (
    <a
      href="#"
      className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors"
      title={label}
      style={{ color: "#5b21b6" }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(124,58,237,0.06)")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      {label}
    </a>
  );
}

function Hero() {
  return (
    <section className="relative pt-20 pb-16 sm:pt-24 sm:pb-20 lg:pt-32 lg:pb-24 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-50 via-white to-indigo-50"></div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="flex items-center justify-center mb-6">
            <div className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium"
                 style={{ background: "rgba(124,58,237,0.1)", color: "#4c1d95" }}>
              <Award className="w-4 h-4 mr-2" />
              Earn rewards for smart financial habits
            </div>
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
            Budget Smart,
            <span style={{ color: "#7c3aed" }}> Earn Rewards</span>
          </h1>
          
          <p className="text-xl sm:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
            Transform your financial management with BudgetBounty. Track expenses, make payments, 
            and earn rewards for staying on budget and making timely payments.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <button
              className="w-full sm:w-auto px-8 py-4 rounded-lg text-lg font-semibold text-white transition-all duration-200 hover:scale-105 shadow-lg"
              style={{
                background: "linear-gradient(90deg,#8b5cf6,#7c3aed)",
                boxShadow: "0 8px 32px rgba(124, 58, 237, 0.3)",
              }}
            >
              Start Earning Rewards
              <ChevronRight className="w-5 h-5 ml-2 inline" />
            </button>
            
            <button className="w-full sm:w-auto px-8 py-4 rounded-lg text-lg font-semibold transition-all duration-200 border-2"
                    style={{ color: "#4c1d95", borderColor: "#7c3aed" }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "rgba(124,58,237,0.05)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "transparent";
                    }}>
              Watch Demo
            </button>
          </div>

          <div className="flex items-center justify-center gap-8 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Bank-level security
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              10,000+ users
            </div>
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              4.8/5 rating
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Features() {
  const [expandedFeature, setExpandedFeature] = useState(null);

  const features = [
    {
      icon: <DollarSign className="w-6 h-6" />,
      title: "Digital Money Transfers",
      description: "Make UPI payments and bank transfers directly from the app. Earn rewards for every transaction.",
      useCases: [
        "UPI payments to friends and family",
        "Bill payments with instant rewards",
        "Bank transfers (NEFT, RTGS, IMPS)",
        "QR code scanning for merchant payments"
      ]
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Smart Cost Control",
      description: "Set budgets for categories like groceries and entertainment. Get real-time spending alerts.",
      useCases: [
        "Monthly budget setting for different categories",
        "Real-time spending notifications",
        "Budget overspend alerts",
        "Weekly and monthly spending summaries"
      ]
    },
    {
      icon: <Bell className="w-6 h-6" />,
      title: "Timed Payment Scheduling",
      description: "Schedule recurring bill payments with our calendar feature. Never miss a payment.",
      useCases: [
        "Automatic electricity and water bill payments",
        "EMI scheduling for loans and credit cards",
        "Insurance premium reminders",
        "Subscription service renewals"
      ]
    },
    {
      icon: <CreditCard className="w-6 h-6" />,
      title: "Investment Tracking",
      description: "Monitor your investment portfolio and track performance over time.",
      useCases: [
        "Mutual fund performance tracking",
        "Stock portfolio monitoring",
        "SIP investment automation",
        "Goal-based investment planning"
      ]
    },
    {
      icon: <FileText className="w-6 h-6" />,
      title: "Digital Locker",
      description: "Securely store financial documents, receipts, and statements.",
      useCases: [
        "Tax document storage and organization",
        "Receipt scanning and categorization",
        "Bank statement archiving",
        "Insurance policy document storage"
      ]
    },
    {
      icon: <Gift className="w-6 h-6" />,
      title: "Rewards Program",
      description: "Earn points for financial activities and redeem them for gift cards and cashback.",
      useCases: [
        "Points for timely bill payments",
        "Rewards for staying within budget",
        "Cashback on UPI transactions",
        "Gift vouchers from partner brands"
      ]
    },
  ];

  return (
    <section className="py-16 sm:py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Everything you need to manage
            <span style={{ color: "#7c3aed" }}> your finances</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            From payments to investments, from budgeting to rewards - BudgetBounty provides a comprehensive platform for all your financial needs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="p-6 rounded-xl transition-all duration-200 border"
              style={{
                background: "linear-gradient(135deg, rgba(139, 92, 246, 0.02), rgba(255, 255, 255, 0.8))",
                borderColor: "rgba(124, 58, 237, 0.1)",
                boxShadow: "0 4px 20px rgba(124, 58, 237, 0.05)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = "0 8px 40px rgba(124, 58, 237, 0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = "0 4px 20px rgba(124, 58, 237, 0.05)";
              }}
            >
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center mb-4 text-white"
                style={{
                  background: "linear-gradient(90deg,#8b5cf6,#7c3aed)",
                }}
              >
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 leading-relaxed mb-4">
                {feature.description}
              </p>
              
              <button
                onClick={() => setExpandedFeature(expandedFeature === index ? null : index)}
                className="flex items-center justify-between w-full text-left text-sm font-medium transition-colors py-2 px-3 rounded-md"
                style={{ 
                  color: "#7c3aed",
                  background: "rgba(124, 58, 237, 0.05)"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(124, 58, 237, 0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(124, 58, 237, 0.05)";
                }}
              >
                View Use Cases
                <ChevronDown 
                  className={`w-4 h-4 transition-transform duration-200 ${
                    expandedFeature === index ? 'rotate-180' : ''
                  }`}
                />
              </button>
              
              {expandedFeature === index && (
                <div className="mt-3 space-y-2 animate-in slide-in-from-top-2 duration-200">
                  {feature.useCases.map((useCase, ucIndex) => (
                    <div
                      key={ucIndex}
                      className="flex items-start gap-2 text-sm text-gray-600 py-1"
                    >
                      <div
                        className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                        style={{ background: "#7c3aed" }}
                      />
                      {useCase}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      step: "01",
      title: "Sign Up & Link Accounts",
      description: "Create your BudgetBounty account and securely link your bank accounts, UPI IDs, and financial institutions.",
    },
    {
      step: "02",
      title: "Set Goals & Budgets",
      description: "Define your financial goals, set category budgets, and configure payment schedules for bills and investments.",
    },
    {
      step: "03",
      title: "Make Smart Transactions",
      description: "Use the app for payments, transfers, and bill management while tracking your spending against budgets.",
    },
    {
      step: "04",
      title: "Earn & Redeem Rewards",
      description: "Collect points for timely payments and budget adherence, then redeem them for cashback and discounts.",
    },
  ];

  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            How <span style={{ color: "#7c3aed" }}>BudgetBounty</span> Works
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Getting started with reward-driven financial management is simple and secure.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="text-center">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white mx-auto mb-4"
                style={{
                  background: "linear-gradient(90deg,#8b5cf6,#7c3aed)",
                  boxShadow: "0 8px 32px rgba(124, 58, 237, 0.25)",
                }}
              >
                {step.step}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {step.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Stats() {
  const stats = [
    { number: "₹10M+", label: "Transactions Processed" },
    { number: "50K+", label: "Rewards Redeemed" },
    { number: "95%", label: "Bills Paid On Time" },
    { number: "4.8★", label: "User Rating" },
  ];

  return (
    <section className="py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div
                className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-2"
                style={{ color: "#7c3aed" }}
              >
                {stat.number}
              </div>
              <div className="text-gray-600 font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="py-16 sm:py-20 lg:py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700"></div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
          Ready to start earning rewards
          <br />
          for smart financial habits?
        </h2>
        <p className="text-xl text-purple-100 mb-8 max-w-2xl mx-auto">
          Join thousands of users who are already managing their finances better and earning rewards with BudgetBounty.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            className="w-full sm:w-auto px-8 py-4 rounded-lg text-lg font-semibold transition-all duration-200 hover:scale-105 shadow-lg"
            style={{
              background: "white",
              color: "#4c1d95",
            }}
          >
            Download Now
          </button>
          <button className="w-full sm:w-auto px-8 py-4 rounded-lg text-lg font-semibold text-white transition-all duration-200 border-2 border-white hover:bg-white hover:text-purple-600">
            Learn More
          </button>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer
      className="w-full border-t"
      role="contentinfo"
      style={{
        background: "white",
        borderColor: "rgba(124,58,237,0.06)",
      }}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-5 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center font-semibold text-white"
              aria-hidden="true"
              style={{
                background: "linear-gradient(90deg,#8b5cf6,#7c3aed)",
                boxShadow: "0 8px 22px rgba(124,58,237,0.12)",
              }}
            >
              BB
            </div>

            <nav aria-label="Footer links" className="flex items-center gap-4 flex-wrap">
              <FooterLink href="#" label="Privacy" />
              <FooterLink href="#" label="Terms" />
              <FooterLink href="#" label="Support" />
            </nav>
          </div>

          <div className="text-sm text-center md:text-right" style={{ color: "#6b21a8" }}>
            <div className="flex items-center gap-2 justify-center md:justify-end">
              <LayoutGrid className="w-4 h-4" style={{ color: "#7c3aed" }} />
              <span style={{ fontWeight: 600 }}>Budget Bounty</span>
            </div>
            <span style={{
              color: "#6b7280",
              fontSize: "clamp(0.75rem, 1.6vw, 0.8125rem)",
              fontWeight: "bold",
            }}>Squad-4 (Sajin Kamaraj)</span>

            <div className="mt-1" style={{
              color: "#6b7280",
              fontSize: "clamp(0.75rem, 1.6vw, 0.8125rem)",
              fontWeight: "bold",
            }}>
              © {new Date().getFullYear()} Budget Bounty — All rights reserved
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({ href, label }) {
  return (
    <a
      href={href}
      className="text-sm rounded-md px-2 py-1 transition-colors"
      style={{
        color: "#5b21b6",
        textDecoration: "none",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "rgba(124,58,237,0.06)";
        e.currentTarget.style.textDecoration = "underline";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "transparent";
        e.currentTarget.style.textDecoration = "none";
      }}
      aria-label={label}
    >
      {label}
    </a>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <Stats />
      <CTA />
      <Footer />
    </div>
  );
}