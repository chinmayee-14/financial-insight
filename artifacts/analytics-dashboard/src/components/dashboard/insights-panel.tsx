import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Loader2, TrendingUp, TrendingDown, Lightbulb, FileText, ChevronRight, AlertTriangle, Activity, Target, Wrench } from "lucide-react";
import { cn, formatNumber, formatPercent } from "@/lib/utils";

interface Insights {
  keyInsights: string[];
  trends: string[];
  pros: string[];
  cons: string[];
  summary: string;
}

interface LocalStats {
  mean: number;
  median: number;
  max: number;
  min: number;
  stdDev: number;
  growthRate: number | null;
  anomalyCount: number;
  negativeCount: number;
  trend: "upward" | "downward" | "flat";
  volatility: "high" | "medium" | "low";
  bullishSignal: boolean;
}

interface InsightsPanelProps {
  insights: Insights | null;
  localStats: LocalStats | null;
  primaryColumn: string;
  isLoading: boolean;
  onGenerate: () => void;
  hasData: boolean;
}

function Section({ title, items, icon: Icon, iconClass, dotClass }: {
  title: string;
  items: string[];
  icon: React.FC<{ className?: string }>;
  iconClass: string;
  dotClass: string;
}) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <div className={`w-7 h-7 rounded-xl flex items-center justify-center ${iconClass}`}>
          <Icon className="w-3.5 h-3.5" />
        </div>
        <h4 className="text-sm font-semibold text-gray-800">{title}</h4>
      </div>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm text-gray-600">
            <span className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotClass}`} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function InsightsPanel({ insights, localStats, primaryColumn, isLoading, onGenerate, hasData }: InsightsPanelProps) {
  const [expanded, setExpanded] = useState(true);

  const localInsights = localStats
    ? [
        `Trend: ${localStats.trend === "upward" ? "Upward growth — the second half of data outperforms the first" : localStats.trend === "downward" ? "Downward decline — the second half underperforms the first" : "Flat trajectory — minimal movement across the dataset"}`,
        `Volatility: ${localStats.volatility === "high" ? `High (CV > 30%) — large swings around mean of ${formatNumber(localStats.mean)}` : localStats.volatility === "medium" ? `Medium (CV 10–30%) — moderate variability detected` : `Low (CV < 10%) — values are stable around ${formatNumber(localStats.mean)}`}`,
        `Anomalies: ${localStats.anomalyCount > 0 ? `${localStats.anomalyCount} outlier(s) beyond ±2σ detected — investigate these spikes` : "No anomalies — data is within normal 2σ bounds"}`,
        localStats.negativeCount > 0 ? `Losses: ${localStats.negativeCount} negative value(s) found in "${primaryColumn}" — review these periods` : `No negative values — all "${primaryColumn}" readings are positive`,
        localStats.bullishSignal ? "Signal: 50 DMA crossed above 200 DMA — bullish momentum signal detected" : "Signal: No golden cross detected — watch for 50/200 DMA crossover",
        `Range: ${formatNumber(localStats.min)} to ${formatNumber(localStats.max)} (spread of ${formatNumber(localStats.max - localStats.min)})`,
        localStats.growthRate != null ? `Overall growth: ${formatPercent(localStats.growthRate)} from start to end of dataset` : "Growth rate unavailable",
      ]
    : [];

  const strategies = [
    "Focus investment on profitable periods identified by upward trend segments",
    "Reduce exposure during loss segments — implement stop-loss thresholds",
    "Optimize operational costs by correlating cost drivers with volatility phases",
  ];
  const techniques = [
    "50 & 200-day moving averages for trend confirmation and crossover signals",
    "Linear regression forecasting for near-term projections",
    "Standard deviation outlier detection (μ ± 2σ) for anomaly identification",
  ];
  const recommendations = [
    "Inventory optimization — align stock levels with demand trend direction",
    "Dynamic pricing — leverage high-volatility periods for margin optimization",
    "Cost control — monitor and reduce spend during downward trend phases",
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-lg overflow-hidden">
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50/60 transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-blue-600 rounded-xl flex items-center justify-center shadow-sm">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-800">AI-Powered Insights</h3>
            <p className="text-xs text-gray-400">GPT analysis + local statistics</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!insights && !isLoading && hasData && (
            <button
              onClick={(e) => { e.stopPropagation(); onGenerate(); }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-sm"
            >
              <Sparkles className="w-3 h-3" /> Generate AI Insights
            </button>
          )}
          <ChevronRight className={cn("w-4 h-4 text-gray-400 transition-transform duration-200", expanded && "rotate-90")} />
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="p-5 space-y-5">

              {/* Loading state */}
              {isLoading && (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full border-2 border-blue-100 animate-pulse" />
                    <Loader2 className="w-6 h-6 text-blue-600 animate-spin absolute inset-0 m-auto" />
                  </div>
                  <p className="text-sm font-medium text-gray-600">Generating AI insights...</p>
                  <p className="text-xs text-gray-400">Analyzing patterns, trends, and anomalies</p>
                </div>
              )}

              {/* No data state */}
              {!hasData && !isLoading && (
                <div className="text-center py-10">
                  <FileText className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                  <p className="text-sm text-gray-500 font-medium">Upload a CSV file first</p>
                </div>
              )}

              {/* Local statistics insights (always shown when data exists) */}
              {hasData && localInsights.length > 0 && !isLoading && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Activity className="w-4 h-4 text-blue-500" />
                    <h4 className="text-sm font-semibold text-gray-700">Statistical Auto-Analysis</h4>
                    <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium">Local · No API needed</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {localInsights.map((item, i) => (
                      <div key={i} className="flex gap-2 p-3 bg-gray-50 rounded-xl border border-gray-100 text-xs text-gray-700">
                        <span className="mt-0.5 w-1.5 h-1.5 rounded-full flex-shrink-0 bg-blue-400" />
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Prompt to generate if no AI insights yet */}
              {hasData && !insights && !isLoading && (
                <div className="text-center py-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100">
                  <Sparkles className="w-9 h-9 text-blue-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-700 font-medium">Ready for deeper AI analysis</p>
                  <p className="text-xs text-gray-400 mt-1 mb-4">GPT will analyze trends, recommend strategies, and summarize findings</p>
                  <button onClick={onGenerate} className="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md">
                    Generate AI Insights
                  </button>
                </div>
              )}

              {/* AI insights */}
              {insights && !isLoading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                  {/* Summary */}
                  {insights.summary && (
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Lightbulb className="w-4 h-4 text-blue-600" />
                        <h4 className="text-xs font-semibold text-blue-800 uppercase tracking-wide">Executive Summary</h4>
                      </div>
                      <p className="text-sm text-blue-900 leading-relaxed">{insights.summary}</p>
                    </div>
                  )}

                  {/* AI sections grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {insights.keyInsights?.length > 0 && (
                      <Section title="Key Insights" items={insights.keyInsights} icon={Lightbulb} iconClass="bg-amber-100 text-amber-700" dotClass="bg-amber-400" />
                    )}
                    {insights.trends?.length > 0 && (
                      <Section title="Trends" items={insights.trends} icon={TrendingUp} iconClass="bg-blue-100 text-blue-700" dotClass="bg-blue-400" />
                    )}
                    {insights.pros?.length > 0 && (
                      <Section title="Strengths" items={insights.pros} icon={TrendingUp} iconClass="bg-green-100 text-green-700" dotClass="bg-green-400" />
                    )}
                    {insights.cons?.length > 0 && (
                      <Section title="Risks" items={insights.cons} icon={AlertTriangle} iconClass="bg-red-100 text-red-700" dotClass="bg-red-400" />
                    )}
                  </div>

                  {/* Strategies, Techniques, Recommendations */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Section title="Strategies" items={strategies} icon={Target} iconClass="bg-violet-100 text-violet-700" dotClass="bg-violet-400" />
                    <Section title="Techniques" items={techniques} icon={Wrench} iconClass="bg-sky-100 text-sky-700" dotClass="bg-sky-400" />
                    <Section title="Recommendations" items={recommendations} icon={TrendingDown} iconClass="bg-orange-100 text-orange-700" dotClass="bg-orange-400" />
                  </div>

                  <div className="flex justify-end">
                    <button onClick={onGenerate} className="text-xs text-blue-500 hover:text-blue-700 flex items-center gap-1 transition-colors">
                      <Sparkles className="w-3 h-3" /> Regenerate
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
