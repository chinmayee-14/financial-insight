import { useState, useCallback, useRef, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import {
  UploadCloud,
  BarChart2,
  RefreshCw,
  FileText,
  TrendingUp,
  Sparkles,
  Activity,
} from "lucide-react";
import { FileUpload } from "@/components/dashboard/file-upload";
import { MainChart, type FilterKey, TIME_FILTERS } from "@/components/dashboard/main-chart";
import { InsightsPanel } from "@/components/dashboard/insights-panel";
import { ColumnSelector } from "@/components/dashboard/column-selector";
import { cn } from "@/lib/utils";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface UploadResult {
  sessionId: string;
  datasetName: string;
  rows: number;
  columns: { name: string; type: string; sample: unknown[] }[];
  data: Record<string, unknown>[];
  metrics: {
    total?: number | null;
    average?: number | null;
    max?: number | null;
    min?: number | null;
    growthRate?: number | null;
    cagr?: number | null;
    primaryColumn?: string | null;
    columnMetrics: Record<string, { total: number; average: number; max: number; min: number; growthRate?: number | null }>;
  };
  hasDateColumn: boolean;
  hasCategoryColumn: boolean;
  dateColumn?: string | null;
  numericColumns: string[];
  categoryColumns: string[];
}

interface Insights {
  keyInsights: string[];
  trends: string[];
  pros: string[];
  cons: string[];
  summary: string;
}

export interface LocalStats {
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

type Tab = "chart" | "insights";

function parseDate(val: unknown): Date | null {
  if (!val) return null;
  const str = String(val).trim();
  const d = new Date(str.length === 7 ? str + "-01" : str);
  return isNaN(d.getTime()) ? null : d;
}

function computeLocalStats(data: Record<string, unknown>[], col: string): LocalStats {
  const vals = data
    .map((r) => parseFloat(String(r[col] ?? "").replace(/[$,%]/g, "")))
    .filter((v) => !isNaN(v));
  if (!vals.length) {
    return { mean: 0, median: 0, max: 0, min: 0, stdDev: 0, growthRate: null, anomalyCount: 0, negativeCount: 0, trend: "flat", volatility: "low", bullishSignal: false };
  }
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const sorted = [...vals].sort((a, b) => a - b);
  const median = vals.length % 2 === 0
    ? (sorted[vals.length / 2 - 1] + sorted[vals.length / 2]) / 2
    : sorted[Math.floor(vals.length / 2)];
  const max = sorted[sorted.length - 1];
  const min = sorted[0];
  const variance = vals.reduce((sum, v) => sum + (v - mean) ** 2, 0) / vals.length;
  const stdDev = Math.sqrt(variance);
  const growthRate = vals.length >= 2 && vals[0] !== 0
    ? ((vals[vals.length - 1] - vals[0]) / Math.abs(vals[0])) * 100
    : null;
  const anomalyCount = vals.filter((v) => v > mean + 2 * stdDev || v < mean - 2 * stdDev).length;
  const negativeCount = vals.filter((v) => v < 0).length;
  const half = Math.floor(vals.length / 2);
  const firstAvg = vals.slice(0, half).reduce((a, b) => a + b, 0) / half;
  const lastAvg = vals.slice(half).reduce((a, b) => a + b, 0) / (vals.length - half);
  const trend: LocalStats["trend"] = lastAvg > firstAvg * 1.02 ? "upward" : lastAvg < firstAvg * 0.98 ? "downward" : "flat";
  const cv = mean !== 0 ? stdDev / Math.abs(mean) : 0;
  const volatility: LocalStats["volatility"] = cv > 0.3 ? "high" : cv > 0.1 ? "medium" : "low";
  const sma = (arr: number[], period: number, i: number) => {
    if (i < period - 1) return null;
    return arr.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0) / period;
  };
  let bullishSignal = false;
  for (let i = 200; i < vals.length; i++) {
    const s50 = sma(vals, 50, i), s200 = sma(vals, 200, i);
    const ps50 = sma(vals, 50, i - 1), ps200 = sma(vals, 200, i - 1);
    if (s50 && s200 && ps50 && ps200 && s50 > s200 && ps50 <= ps200) { bullishSignal = true; break; }
  }
  return { mean, median, max, min, stdDev, growthRate, anomalyCount, negativeCount, trend, volatility, bullishSignal };
}

export default function Home() {
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("chart");
  const [primaryColumn, setPrimaryColumn] = useState<string>("");
  const [uploadError, setUploadError] = useState<string | null>(null);

  // ── Range filter — lifted to parent so chart & insights share the same state ──
  const [activeFilter, setActiveFilter] = useState<FilterKey>("MAX");

  // Ref always valid because chart is never unmounted (CSS show/hide)
  const chartRef = useRef<HTMLDivElement>(null);

  // ── Filtered data: computed from full dataset + activeFilter ──────────────────
  const filteredData = useMemo<Record<string, unknown>[]>(() => {
    if (!uploadResult) return [];
    if (activeFilter === "MAX") return uploadResult.data;

    const days = TIME_FILTERS.find((f) => f.label === activeFilter)!.days;
    const dateCol = uploadResult.dateColumn;

    if (dateCol) {
      const sorted = [...uploadResult.data].sort((a, b) => {
        const da = parseDate(a[dateCol]);
        const db = parseDate(b[dateCol]);
        return da && db ? da.getTime() - db.getTime() : 0;
      });
      const latest = parseDate(sorted.at(-1)?.[dateCol]);
      if (latest) {
        const cutoff = new Date(latest.getTime() - days * 86_400_000);
        const byDate = sorted.filter((r) => {
          const d = parseDate(r[dateCol]);
          return d && d >= cutoff;
        });
        return byDate.length >= 2 ? byDate : sorted.slice(-days);
      }
      return sorted.slice(-days);
    }

    // No date column — index-based slice
    return uploadResult.data.slice(-days);
  }, [uploadResult, activeFilter]);

  // ── Local stats always computed on filtered data ───────────────────────────────
  const localStats = useMemo<LocalStats | null>(() => {
    if (!filteredData.length || !primaryColumn) return null;
    return computeLocalStats(filteredData, primaryColumn);
  }, [filteredData, primaryColumn]);

  // ── Re-generate AI insights when filter changes (if insights already generated) ─
  const insightsRef = useRef<Insights | null>(null);
  insightsRef.current = insights;

  const generateInsights = useCallback(async (data: Record<string, unknown>[], result: UploadResult) => {
    if (!result) return;
    setIsGeneratingInsights(true);
    try {
      const res = await fetch(`${API_BASE}/api/analytics/insights`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          datasetName: result.datasetName,
          metrics: result.metrics,
          columns: result.columns,
          rows: data.length,
          sampleData: data.slice(0, 10),
        }),
      });
      if (!res.ok) throw new Error("Failed to generate insights");
      setInsights(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingInsights(false);
    }
  }, []);

  // Trigger re-generation when filter changes — but only if insights were already fetched
  useEffect(() => {
    if (!uploadResult || !insightsRef.current) return;
    generateInsights(filteredData, uploadResult);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFilter, uploadResult]);

  const handleUpload = useCallback(async (file: File) => {
    setIsUploading(true);
    setUploadError(null);
    setInsights(null);
    setActiveFilter("MAX");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("datasetName", file.name.replace(/\.csv$/i, ""));
      const res = await fetch(`${API_BASE}/api/analytics/upload`, { method: "POST", body: formData });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Upload failed" }));
        throw new Error(err.error || `Upload failed: ${res.status}`);
      }
      const result: UploadResult = await res.json();
      setUploadResult(result);
      setPrimaryColumn(result.metrics.primaryColumn ?? result.numericColumns[0] ?? "");
      setActiveTab("chart");
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setIsUploading(false);
    }
  }, []);

  const handleGenerateInsights = useCallback(() => {
    if (!uploadResult) return;
    setActiveTab("insights");
    generateInsights(filteredData, uploadResult);
  }, [uploadResult, filteredData, generateInsights]);

  const handleReset = useCallback(() => {
    setUploadResult(null);
    setInsights(null);
    setPrimaryColumn("");
    setActiveTab("chart");
    setUploadError(null);
    setActiveFilter("MAX");
  }, []);

  const tabs: { id: Tab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: "chart", label: "Chart & Forecast", icon: TrendingUp },
    { id: "insights", label: "AI Insights", icon: Sparkles },
  ];

  return (
    <div className="min-h-screen" style={{ background: "#f8fafc" }}>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-md">
              <BarChart2 className="w-4 h-4 text-white" />
            </div>
            <span className="text-base font-bold text-gray-900">Financial Insight Pro</span>
            {uploadResult && <span className="ml-1 text-sm text-gray-400">· {uploadResult.datasetName}</span>}
          </div>
          {uploadResult && (
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-gray-200 text-gray-600 bg-white hover:bg-gray-50 transition-all shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5" /> New File
            </button>
          )}
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Upload screen */}
        {!uploadResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl mx-auto mt-10"
          >
            <div className="text-center mb-8">
              <div className="w-16 h-16 mx-auto bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-lg mb-5">
                <UploadCloud className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Business Financial Analytics</h1>
              <p className="text-gray-500">Upload any CSV to generate interactive dashboards and AI insights.</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-lg">
              <FileUpload onUpload={handleUpload} isLoading={isUploading} />
              {uploadError && <p className="mt-3 text-sm text-red-600 text-center">{uploadError}</p>}
            </div>
            <div className="grid grid-cols-3 gap-3 mt-5">
              {[
                { icon: TrendingUp, title: "Forecast Charts", desc: "Linear regression + moving averages" },
                { icon: Sparkles, title: "AI Insights", desc: "GPT-powered trend analysis" },
                { icon: FileText, title: "Range Filtering", desc: "1M / 3M / 6M / 10M / MAX views" },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.title} className="text-center p-4 bg-white border border-gray-200 rounded-2xl shadow-sm">
                    <div className="w-9 h-9 mx-auto bg-blue-50 rounded-xl flex items-center justify-center mb-2">
                      <Icon className="w-4 h-4 text-blue-600" />
                    </div>
                    <p className="text-xs font-semibold text-gray-800">{feat.title}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5 leading-snug">{feat.desc}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Dashboard */}
        {uploadResult && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">

            {/* Signal badges */}
            {localStats && (localStats.anomalyCount > 0 || localStats.negativeCount > 0 || localStats.bullishSignal) && (
              <div className="flex flex-wrap gap-2">
                {localStats.anomalyCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold rounded-full">
                    <Activity className="w-3 h-3" /> {localStats.anomalyCount} Anomaly{localStats.anomalyCount > 1 ? "ies" : ""} Detected
                  </span>
                )}
                {localStats.negativeCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-full">
                    ↓ {localStats.negativeCount} Negative Value{localStats.negativeCount > 1 ? "s" : ""}
                  </span>
                )}
                {localStats.bullishSignal && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 border border-green-200 text-green-700 text-xs font-semibold rounded-full">
                    ↑ Bullish MA Crossover Signal
                  </span>
                )}
              </div>
            )}

            {/* Tab bar + column selector */}
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
                {tabs.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => {
                      setActiveTab(id);
                      if (id === "insights" && !insights && !isGeneratingInsights) handleGenerateInsights();
                    }}
                    className={cn(
                      "flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-all duration-150",
                      activeTab === id ? "bg-blue-600 text-white shadow-sm" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50",
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </button>
                ))}
              </div>
              {activeTab === "chart" && uploadResult.numericColumns.length > 1 && (
                <ColumnSelector
                  columns={uploadResult.numericColumns}
                  selected={primaryColumn}
                  onChange={setPrimaryColumn}
                />
              )}
            </div>

            {/*
              Both panels always rendered (CSS show/hide):
              - Chart keeps its state across tab switches (brush zoom stays)
              - chartRef is always valid
              - Insights keep their loaded state
              - Both reflect the same filteredData (same activeFilter)
            */}
            <div style={{ display: activeTab === "chart" ? "block" : "none" }}>
              <div ref={chartRef}>
                {uploadResult.numericColumns.length > 0 ? (
                  <MainChart
                    data={filteredData}
                    dateColumn={uploadResult.dateColumn ?? null}
                    primaryColumn={primaryColumn || uploadResult.numericColumns[0]}
                    numericColumns={uploadResult.numericColumns}
                    showForecast
                    activeFilter={activeFilter}
                    onFilterChange={setActiveFilter}
                  />
                ) : (
                  <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
                    <BarChart2 className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                    <p className="text-sm text-gray-500 font-medium">No numeric columns detected</p>
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: activeTab === "insights" ? "block" : "none" }}>
              <InsightsPanel
                insights={insights}
                localStats={localStats}
                primaryColumn={primaryColumn}
                isLoading={isGeneratingInsights}
                onGenerate={handleGenerateInsights}
                hasData={!!uploadResult}
                activeFilter={activeFilter}
              />
            </div>

          </motion.div>
        )}
      </main>
    </div>
  );
}
