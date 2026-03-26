import React, { useState } from 'react';
import { Badge } from "@/components/ui/badge";
import { FlaskConical, ArrowRight, Zap } from "lucide-react";

export function ExperimentOptimizationAgent() {
  const [exp, setExp] = useState<any>(null);

  const proposeExperiment = () => {
    setExp({
      title: "ROI-First Script",
      metric: "15% Prop. Lift"
    });
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-500/5 rounded-lg border border-purple-500/10">
            <FlaskConical className="w-5 h-5 text-purple-500/70" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Optimization Agent</h3>
            <p className="text-sm text-slate-500">Strategy A/B testing and patterns.</p>
          </div>
        </div>
      </div>
      
      <div className="space-y-4">
        <button 
          onClick={proposeExperiment}
          className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-purple-600 transition-colors group px-0"
          data-testid="button-propose-experiment"
        >
          Propose New Experiment
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </button>

        {exp && (
          <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-100 animate-in fade-in slide-in-from-top-2">
            <h4 className="text-xs font-bold text-purple-900 mb-1">{exp.title}</h4>
            <div className="flex items-center gap-1.5 text-[10px] text-purple-600 font-medium">
              <Zap className="w-3 h-3 fill-current" /> Target: {exp.metric}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
