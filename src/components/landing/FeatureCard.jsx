import React from "react";
import { CreditCard, Calendar, Lock, Gift, BarChart, FileText, Shield } from "lucide-react";

/**
 * Simple card used inside FeaturesTabs grid
 * accepts title, children (description), icon (JSX), note
 */
export default function FeatureCard({ title, icon, description, note }) {
  return (
    <div className="bg-white border rounded-2xl p-5 shadow-sm hover:shadow-md transition">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ background: "rgba(124,58,237,0.06)" }}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-semibold text-purple-700 truncate">{title}</h4>
          </div>
          <p className="mt-2 text-sm text-purple-600">{description}</p>
          {note && <div className="mt-3 text-xs text-purple-500">{note}</div>}
        </div>
      </div>
    </div>
  );
}
