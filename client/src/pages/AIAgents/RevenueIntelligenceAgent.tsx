import React, { useState } from 'react';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, ArrowRight } from "lucide-react";

export function RevenueIntelligenceAgent() {
  const [insights, setInsights] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyze = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setInsights([
        "Q3 Revenue is pacing 12% above target due to high mid-market expansion.",
        "Churn rate in Enterprise segment increased by 2%.",
        "Conversion from Demo to Proposal improved by 5%."
      ]);
      setIsAnalyzing(false);
    }, 1000);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/5 rounded-lg border border-blue-500/10">
            <TrendingUp className="w-5 h-5 text-blue-500/70" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Revenue Intelligence Agent</h3>
            <p className="text-sm text-slate-500">Analyze revenue and pipeline data.</p>
          </div>
        </div>
        <Badge variant="outline" className="bg-blue-50/50 text-blue-600/70 border-blue-100">Active</Badge>
      </div>
      
      <div className="space-y-4">
        <button 
          onClick={analyze} 
          disabled={isAnalyzing}
          className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-blue-600 transition-colors group px-0"
          data-testid="button-analyze-revenue"
        >
          {isAnalyzing ? "Analyzing..." : "Generate Revenue Insights"}
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </button>

        {insights.length > 0 && (
          <div className="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-100 animate-in fade-in slide-in-from-top-2">
            {insights.map((insight, i) => (
              <div key={i} className="flex gap-2 items-start text-sm text-slate-600">
                <div className="mt-1.5 w-1 h-1 rounded-full bg-blue-400 shrink-0" />
                <p>{insight}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
