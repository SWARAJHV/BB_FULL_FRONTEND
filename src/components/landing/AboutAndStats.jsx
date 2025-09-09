import React from "react";

export default function AboutAndStats() {
  return (
    <section className="my-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="col-span-2 bg-white p-6 rounded-2xl border shadow-sm" style={{ borderColor: "rgba(124,58,237,0.04)" }}>
          <h3 className="text-xl font-semibold text-purple-700">Project Overview</h3>
          <p className="mt-2 text-sm text-purple-600">
            BudgetBounty provides a single platform to manage finances, pay bills, track investments, store documents, and earn
            rewards for on-time and goal-driven financial behaviour. It emphasizes security, scalability and third-party integrations
            (payment rails, insurance APIs, tax systems). :contentReference[oaicite:0]{index=0}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-purple-50">
              <div className="text-sm font-semibold text-purple-700">UPI & Bank Transfers</div>
              <div className="text-xs text-purple-600 mt-1">Multi-rail payments with receipts and rewards. :contentReference[oaicite:1]{index=1}</div>
            </div>
            <div className="p-3 rounded-lg bg-purple-50">
              <div className="text-sm font-semibold text-purple-700">Digital Locker</div>
              <div className="text-xs text-purple-600 mt-1">Secure doc storage with manual & auto upload + OCR-ready ideas. :contentReference[oaicite:2]{index=2}</div>
            </div>
            <div className="p-3 rounded-lg bg-purple-50">
              <div className="text-sm font-semibold text-purple-700">Tax Wise</div>
              <div className="text-xs text-purple-600 mt-1">Calculator + reminders for tax payments. :contentReference[oaicite:3]{index=3}</div>
            </div>
            <div className="p-3 rounded-lg bg-purple-50">
              <div className="text-sm font-semibold text-purple-700">Rewards Program</div>
              <div className="text-xs text-purple-600 mt-1">Points tracking, redemption & partner integrations. :contentReference[oaicite:4]{index=4}</div>
            </div>
          </div>
        </div>

        {/* Quick stats or constraints */}
        <aside className="bg-white p-6 rounded-2xl border shadow-sm" style={{ borderColor: "rgba(124,58,237,0.04)" }}>
          <h4 className="text-sm font-semibold text-purple-700">Non-functional priorities</h4>
          <ul className="mt-3 text-sm text-purple-600 space-y-2">
            <li>Security & encryption</li>
            <li>High throughput for payments & transactions</li>
            <li>Scalability and reliable backups</li>
            <li>Compatibility across devices</li>
          </ul>
          <div className="mt-3 text-xs text-purple-500">Taken from BRD non-functional requirements. :contentReference[oaicite:5]{index=5}</div>
        </aside>
      </div>
    </section>
  );
}
