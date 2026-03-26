import React, { useState } from 'react';
import { Badge } from "@/components/ui/badge";
import { Filter, ArrowRight, AlertCircle } from "lucide-react";

export function PipelineAnalystAgent() {
  const [analysis, setAnalysis] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const runAnalysis = () => {
    setIsLoading(true);
    setTimeout(() => {
      setAnalysis([
        { stage: "Qualified -> Demo", status: "Delayed", msg: "Average time-in-stage +4 days." },
        { stage: "Proposal -> Closing", status: "Bottleneck", msg: "34 deals stuck >15 days." }
      ]);
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/5 rounded-lg border border-indigo-500/10">
            <Filter className="w-5 h-5 text-indigo-500/70" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Pipeline & Funnel Analyst</h3>
            <p className="text-sm text-slate-500">Detect bottlenecks and drop-offs.</p>
          </div>
        </div>
        <Badge variant="outline" className="bg-indigo-50/50 text-indigo-600/70 border-indigo-100">Ready</Badge>
      </div>

      <div className="space-y-4">
        <button 
          onClick={runAnalysis} 
          disabled={isLoading}
          className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-indigo-600 transition-colors group px-0"
          data-testid="button-run-pipeline-analysis"
        >
          {isLoading ? "Analyzing..." : "Analyze Pipeline Velocity"}
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </button>

        {analysis.length > 0 && (
          <div className="grid grid-cols-1 gap-3 animate-in fade-in slide-in-from-top-2">
            {analysis.map((item, i) => (
              <div key={i} className="p-3 rounded-xl border border-slate-100 bg-slate-50 flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-amber-500/70 shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium text-slate-900 text-xs">{item.stage}</span>
                  <p className="text-[11px] text-slate-500">{item.msg}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
