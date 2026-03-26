import React, { useState } from 'react';
import { Badge } from "@/components/ui/badge";
import { Users, ArrowRight, Clock } from "lucide-react";

export function SalesActivityAgent() {
  const [risks, setRisks] = useState<any[]>([]);

  const checkActivities = () => {
    setRisks([
      { account: 'Acme Corp', risk: 'Lost Momentum' },
      { account: 'Global Tech', risk: 'Stalled stage' }
    ]);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-500/5 rounded-lg border border-orange-500/10">
            <Users className="w-5 h-5 text-orange-500/70" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Sales Activity Agent</h3>
            <p className="text-sm text-slate-500">Monitor calls, tasks, and updates.</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <button 
          onClick={checkActivities}
          className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-orange-600 transition-colors group px-0"
          data-testid="button-detect-activity-friction"
        >
          Detect Activity Friction
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </button>

        {risks.length > 0 && (
          <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
            {risks.map((risk, i) => (
              <div key={i} className="p-3 rounded-xl border border-slate-100 bg-slate-50 flex justify-between items-center">
                <span className="text-xs font-medium text-slate-700">{risk.account}</span>
                <Badge variant="outline" className="text-[10px] text-red-500/70 border-red-100">{risk.risk}</Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
