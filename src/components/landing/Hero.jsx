import React from "react";

export default function Hero() {
  return (
    <section className="mt-8 mb-8">
      <div className="rounded-2xl bg-white p-8 shadow-sm border" style={{ borderColor: "rgba(124,58,237,0.06)" }}>
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-white text-lg font-bold"
              style={{ background: "linear-gradient(90deg,#8b5cf6,#7c3aed)", boxShadow: "0 10px 30px rgba(124,58,237,0.12)" }}
              aria-hidden
            >
              BB
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <h1 className="text-3xl md:text-4xl font-extrabold text-purple-700 leading-tight">
              BudgetBounty — Reward-driven budgeting that actually helps you save.
            </h1>
            <p className="mt-2 text-lg text-purple-600 max-w-2xl">
              A single app to track expenses, schedule bills, manage taxes, store financial documents, and earn
              rewards for smart money behaviour.
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href="#features"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border shadow-sm text-purple-700 font-semibold hover:shadow-md"
                style={{ borderColor: "rgba(124,58,237,0.08)" }}
              >
                Explore features
              </a>
              <a
                href="#"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold shadow hover:scale-[1.02] transition"
              >
                Get early access
              </a>
            </div>
          </div>

          <div className="w-full md:w-64">
            <div className="bg-gradient-to-b from-purple-50 to-white p-4 rounded-xl border" style={{ borderColor: "rgba(124,58,237,0.04)" }}>
              <div className="text-sm font-medium text-purple-700">Key metric</div>
              <div className="mt-2 text-2xl font-bold text-purple-800">Earn as you pay</div>
              <div className="mt-1 text-xs text-purple-500">Rewards when you pay bills, save and hit budgets.</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
