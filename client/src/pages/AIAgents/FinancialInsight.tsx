import React from "react";
import { DollarSign } from "lucide-react";

export function FinancialInsight() {
  return (
    <div className="p-8 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-green-600" />
            Financial Insight
          </h2>
          <p className="text-slate-500">Coming soon.</p>
        </div>
      </div>
      <div className="flex justify-center items-center h-64 bg-slate-50 rounded-xl border border-dashed border-slate-200">
        <p className="text-slate-400">Content for Financial Insight will be added here.</p>
      </div>
    </div>
  );
}
