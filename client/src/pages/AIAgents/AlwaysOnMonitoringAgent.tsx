import React, { useEffect, useState } from 'react';
import { Activity, ArrowRight, Bell } from "lucide-react";

export function AlwaysOnMonitoringAgent() {
  const [logs, setLogs] = useState<string[]>([]);
  
  useEffect(() => {
    const messages = ["Anomaly detected in Outbound.", "Monthly target 75% achieved."];
    setLogs(messages);
  }, []);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/5 rounded-lg border border-emerald-500/10">
            <Activity className="w-5 h-5 text-emerald-500/70" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Monitoring Agent</h3>
            <p className="text-sm text-slate-500">Real-time KPI anomaly detection.</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-50 border border-emerald-100">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">Live</span>
        </div>
      </div>

      <div className="space-y-2">
        {logs.map((log, i) => (
          <div key={i} className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
            <Bell className="w-3 h-3 text-emerald-500/70" />
            <p className="text-[11px] text-slate-600">{log}</p>
          </div>
        ))}
        <button className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-emerald-600 transition-colors group px-0 pt-2">
          View Detailed Logs
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  );
}
