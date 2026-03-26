import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Loader2,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  FileText,
  ChevronDown,
  Activity,
  Target,
  Wrench,
  TrendingDown,
} from "lucide-react";
import { useState } from "react";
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

type FilterKey = "1M" | "3M" | "6M" | "10M" | "MAX";

interface InsightsPanelProps {
  insights: Insights | null;
  localStats: LocalStats | null;
  primaryColumn: string;
  isLoading: boolean;
  onGenerate: () => void;
  hasData: boolean;
  activeFilter: FilterKey;
}

// ── Section component — full-width stacked card ──────────────────────────────
function Section({
  title,
  items,
  icon: Icon,
  accent,
}: {
  title: string;
  items: string[];
  icon: React.FC<{ className?: string }>;
  accent: string; // tailwind border-left color class e.g. "border-blue-400"
}) {
  if (!items.length) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white border border-gray-100 rounded-2xl p-4 shadow-sm border-l-4 ${accent}`}
    >
      <div className="flex items-center gap-2 mb-3">
        <Icon className="w-4 h-4 text-gray-500" />
        <h4 className="text-sm font-semibold text-gray-800">{title}</h4>
        <span className="text-xs text-gray-400 ml-auto">{items.length} item{items.length > 1 ? "s" : ""}</span>
      </div>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2.5 text-sm text-gray-600 leading-snug">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 bg-current opacity-40" />
            {item}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

// ── Collapsible wrapper ───────────────────────────────────────────────────────
function CollapsibleSection({
  title,
  icon: Icon,
  badge,
  defaultOpen = true,
  children,
}: {
  title: string;
  icon: React.FC<{ className?: string }>;
  badge?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="space-y-3">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-2 text-left group"
      >
        <Icon className="w-4 h-4 text-blue-500 flex-shrink-0" />
        <span className="text-sm font-semibold text-gray-700 flex-1">{title}</span>
        {badge && (
          <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium">{badge}</span>
        )}
        <ChevronDown className={cn("w-4 h-4 text-gray-400 transition-transform duration-200", open && "rotate-180")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function InsightsPanel({
  insights,
  localStats,
  primaryColumn,
  isLoading,
  onGenerate,
  hasData,
  activeFilter,
}: InsightsPanelProps) {
  // ── Local auto-analysis items ─────────────────────────────────────────────
  const localItems = localStats
    ? [
        `Trend: ${localStats.trend === "upward" ? "Upward growth — second half of dataset outperforms first half" : localStats.trend === "downward" ? "Downward decline — second half underperforms first half" : "Flat trajectory — minimal change across dataset"}`,
        `Volatility: ${localStats.volatility === "high" ? `High (CV > 30%) — large swings around mean of ${formatNumber(localStats.mean)}` : localStats.volatility === "medium" ? `Medium (CV 10–30%) — moderate variability detected` : `Low (CV < 10%) — stable values around ${formatNumber(localStats.mean)}`}`,
        `Anomalies: ${localStats.anomalyCount > 0 ? `${localStats.anomalyCount} outlier(s) detected beyond ±2σ — investigate these spikes` : "None — all values within normal ±2σ bounds"}`,
        localStats.negativeCount > 0
          ? `Losses: ${localStats.negativeCount} negative value(s) in "${primaryColumn}" — review these periods`
          : `No negative values — all "${primaryColumn}" readings are positive`,
        localStats.bullishSignal
          ? "Signal: 50 DMA crossed above 200 DMA — bullish momentum (golden cross) detected"
          : "Signal: No golden cross detected — watch for 50/200 DMA crossover",
        `Range: ${formatNumber(localStats.min)} to ${formatNumber(localStats.max)} (spread: ${formatNumber(localStats.max - localStats.min)})`,
        localStats.growthRate != null
          ? `Overall growth in this range: ${formatPercent(localStats.growthRate)}`
          : "Growth rate: insufficient data",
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

  const rangeLabel = activeFilter === "MAX" ? "Full dataset" : `Last ${activeFilter}`;

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-lg overflow-hidden">

      {/* ── Header ── */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-blue-600 rounded-xl flex items-center justify-center shadow-sm">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-800">AI-Powered Insights</h3>
            <p className="text-xs text-gray-400">
              GPT analysis + local statistics · <span className="text-blue-500 font-medium">{rangeLabel}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!insights && !isLoading && hasData && (
            <button
              onClick={onGenerate}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-sm"
            >
              <Sparkles className="w-3 h-3" /> Generate AI Insights
            </button>
          )}
          {insights && !isLoading && (
            <button
              onClick={onGenerate}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-all"
            >
              <Sparkles className="w-3 h-3" /> Refresh
            </button>
          )}
        </div>
      </div>

      {/* ── Body ── */}
      <div className="p-5 space-y-6">

        {/* Loading */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-full border-2 border-blue-100 animate-pulse" />
              <Loader2 className="w-6 h-6 text-blue-600 animate-spin absolute inset-0 m-auto" />
            </div>
            <p className="text-sm font-medium text-gray-600">Generating AI insights…</p>
            <p className="text-xs text-gray-400">Analyzing patterns, trends, and anomalies</p>
          </div>
        )}

        {/* No data */}
        {!hasData && !isLoading && (
          <div className="text-center py-10">
            <FileText className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-sm text-gray-500 font-medium">Upload a CSV file first</p>
          </div>
        )}

        {!isLoading && hasData && (
          <>
            {/* ① Statistical Auto-Analysis */}
            <CollapsibleSection
              title="Statistical Auto-Analysis"
              icon={Activity}
              badge="Local · No API needed"
              defaultOpen
            >
              <div className="space-y-2">
                {localItems.map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="flex gap-2.5 p-3 bg-gray-50 rounded-xl border border-gray-100 text-sm text-gray-700"
                  >
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 bg-blue-400" />
                    {item}
                  </motion.div>
                ))}
              </div>
            </CollapsibleSection>

            {/* Prompt if no AI insights */}
            {!insights && (
              <div className="text-center py-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100">
                <Sparkles className="w-9 h-9 text-blue-300 mx-auto mb-2" />
                <p className="text-sm text-gray-700 font-medium">Ready for deeper AI analysis</p>
                <p className="text-xs text-gray-400 mt-1 mb-4">
                  GPT will analyze trends, recommend strategies, and summarize findings for the <strong>{rangeLabel}</strong> range
                </p>
                <button
                  onClick={onGenerate}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md"
                >
                  Generate AI Insights
                </button>
              </div>
            )}

            {/* AI Insights sections */}
            {insights && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">

                {/* ② Executive Summary */}
                {insights.summary && (
                  <CollapsibleSection title="Executive Summary" icon={FileText} defaultOpen>
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Lightbulb className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-semibold text-blue-700 uppercase tracking-wide">Summary</span>
                      </div>
                      <p className="text-sm text-blue-900 leading-relaxed">{insights.summary}</p>
                    </div>
                  </CollapsibleSection>
                )}

                {/* ③ Key Insights */}
                {insights.keyInsights?.length > 0 && (
                  <CollapsibleSection title="Key Insights" icon={Lightbulb} defaultOpen>
                    <Section
                      title="Key Insights"
                      items={insights.keyInsights}
                      icon={Lightbulb}
                      accent="border-amber-400"
                    />
                  </CollapsibleSection>
                )}

                {/* ④ Trends */}
                {insights.trends?.length > 0 && (
                  <CollapsibleSection title="Trends" icon={TrendingUp} defaultOpen>
                    <Section
                      title="Trends"
                      items={insights.trends}
                      icon={TrendingUp}
                      accent="border-blue-400"
                    />
                  </CollapsibleSection>
                )}

                {/* ⑤ Strengths */}
                {insights.pros?.length > 0 && (
                  <CollapsibleSection title="Strengths" icon={TrendingUp} defaultOpen>
                    <Section
                      title="Strengths"
                      items={insights.pros}
                      icon={TrendingUp}
                      accent="border-green-400"
                    />
                  </CollapsibleSection>
                )}

                {/* ⑥ Risks */}
                {insights.cons?.length > 0 && (
                  <CollapsibleSection title="Risks" icon={AlertTriangle} defaultOpen>
                    <Section
                      title="Risks"
                      items={insights.cons}
                      icon={AlertTriangle}
                      accent="border-red-400"
                    />
                  </CollapsibleSection>
                )}

                {/* ⑦ Strategies */}
                <CollapsibleSection title="Strategies" icon={Target} defaultOpen>
                  <Section
                    title="Strategies"
                    items={strategies}
                    icon={Target}
                    accent="border-violet-400"
                  />
                </CollapsibleSection>

                {/* ⑧ Techniques */}
                <CollapsibleSection title="Techniques" icon={Wrench} defaultOpen>
                  <Section
                    title="Techniques"
                    items={techniques}
                    icon={Wrench}
                    accent="border-sky-400"
                  />
                </CollapsibleSection>

                {/* ⑨ Recommendations */}
                <CollapsibleSection title="Recommendations" icon={TrendingDown} defaultOpen>
                  <Section
                    title="Recommendations"
                    items={recommendations}
                    icon={TrendingDown}
                    accent="border-orange-400"
                  />
                </CollapsibleSection>

              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
