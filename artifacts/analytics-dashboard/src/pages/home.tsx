import { useState, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  UploadCloud,
  BarChart2,
  Download,
  RefreshCw,
  FileText,
  TrendingUp,
  Sparkles,
  Activity,
} from "lucide-react";
import { FileUpload } from "@/components/dashboard/file-upload";
import { MainChart } from "@/components/dashboard/main-chart";
import { InsightsPanel } from "@/components/dashboard/insights-panel";
import { ColumnSelector } from "@/components/dashboard/column-selector";
import { cn, formatNumber, formatPercent } from "@/lib/utils";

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

type Tab = "chart" | "insights";

function computeLocalStats(data: Record<string, unknown>[], col: string): LocalStats {
  const vals = data
    .map((r) => parseFloat(String(r[col] ?? "").replace(/[$,%]/g, "")))
    .filter((v) => !isNaN(v));
  if (!vals.length) return { mean: 0, median: 0, max: 0, min: 0, stdDev: 0, growthRate: null, anomalyCount: 0, negativeCount: 0, trend: "flat", volatility: "low", bullishSignal: false };

  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const sorted = [...vals].sort((a, b) => a - b);
  const median = vals.length % 2 === 0 ? (sorted[vals.length / 2 - 1] + sorted[vals.length / 2]) / 2 : sorted[Math.floor(vals.length / 2)];
  const max = sorted[sorted.length - 1];
  const min = sorted[0];
  const variance = vals.reduce((sum, v) => sum + (v - mean) ** 2, 0) / vals.length;
  const stdDev = Math.sqrt(variance);
  const growthRate = vals.length >= 2 && vals[0] !== 0 ? ((vals[vals.length - 1] - vals[0]) / Math.abs(vals[0])) * 100 : null;
  const anomalyCount = vals.filter((v) => v > mean + 2 * stdDev || v < mean - 2 * stdDev).length;
  const negativeCount = vals.filter((v) => v < 0).length;

  const half = Math.floor(vals.length / 2);
  const firstAvg = vals.slice(0, half).reduce((a, b) => a + b, 0) / half;
  const lastAvg = vals.slice(half).reduce((a, b) => a + b, 0) / (vals.length - half);
  const trend = lastAvg > firstAvg * 1.02 ? "upward" : lastAvg < firstAvg * 0.98 ? "downward" : "flat";
  const volatility = (stdDev / mean) > 0.3 ? "high" : (stdDev / mean) > 0.1 ? "medium" : "low";

  const sma = (arr: number[], period: number, i: number) => {
    if (i < period - 1) return null;
    return arr.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0) / period;
  };
  let bullishSignal = false;
  for (let i = 200; i < vals.length; i++) {
    const s50 = sma(vals, 50, i);
    const s200 = sma(vals, 200, i);
    const prevS50 = sma(vals, 50, i - 1);
    const prevS200 = sma(vals, 200, i - 1);
    if (s50 && s200 && prevS50 && prevS200) {
      if (s50 > s200 && prevS50 <= prevS200) { bullishSignal = true; break; }
    }
  }

  return { mean, median, max, min, stdDev, growthRate, anomalyCount, negativeCount, trend, volatility, bullishSignal };
}

function StatCard({ label, value, sub, color }: { label: string; value: string; sub?: string; color: string }) {
  return (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col gap-1`}>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
      <p className={`text-xl font-bold font-display ${color}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400">{sub}</p>}
    </div>
  );
}

export default function Home() {
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("chart");
  const [primaryColumn, setPrimaryColumn] = useState<string>("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const dashboardRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  const localStats = useMemo<LocalStats | null>(() => {
    if (!uploadResult || !primaryColumn) return null;
    return computeLocalStats(uploadResult.data, primaryColumn);
  }, [uploadResult, primaryColumn]);

  const handleUpload = useCallback(async (file: File) => {
    setIsUploading(true);
    setUploadError(null);
    setInsights(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("datasetName", file.name.replace(/\.csv$/i, ""));
      const res = await fetch(`${API_BASE}/api/analytics/upload`, {
        method: "POST",
        body: formData,
      });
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

  const handleGenerateInsights = useCallback(async () => {
    if (!uploadResult) return;
    setIsGeneratingInsights(true);
    setActiveTab("insights");
    try {
      const res = await fetch(`${API_BASE}/api/analytics/insights`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          datasetName: uploadResult.datasetName,
          metrics: uploadResult.metrics,
          columns: uploadResult.columns,
          rows: uploadResult.rows,
          sampleData: uploadResult.data.slice(0, 10),
        }),
      });
      if (!res.ok) throw new Error("Failed to generate insights");
      const data: Insights = await res.json();
      setInsights(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingInsights(false);
    }
  }, [uploadResult]);

  const handleDownloadPdf = useCallback(async () => {
    if (!uploadResult) return;
    setIsDownloadingPdf(true);
    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: html2canvas } = await import("html2canvas");

      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const W = pdf.internal.pageSize.getWidth();
      const H = pdf.internal.pageSize.getHeight();
      const BLUE = [30, 64, 175] as const;
      const DARK = [17, 24, 39] as const;
      const GRAY = [107, 114, 128] as const;
      const LIGHT = [248, 250, 252] as const;

      const addFooter = (page: number) => {
        pdf.setFontSize(8);
        pdf.setTextColor(...GRAY);
        pdf.text(`Financial Insight Pro  ·  ${uploadResult.datasetName}  ·  Page ${page}`, W / 2, H - 6, { align: "center" });
        pdf.setDrawColor(229, 231, 235);
        pdf.line(14, H - 10, W - 14, H - 10);
      };

      // ─── Page 1: Cover ───────────────────────────────────────────────
      pdf.setFillColor(...BLUE);
      pdf.rect(0, 0, W, H, "F");
      pdf.setFillColor(255, 255, 255, 0.06);

      pdf.setFontSize(42);
      pdf.setTextColor(255, 255, 255);
      pdf.setFont("helvetica", "bold");
      pdf.text("Financial Insight Pro", W / 2, H / 2 - 20, { align: "center" });

      pdf.setFontSize(18);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(196, 213, 255);
      pdf.text(uploadResult.datasetName, W / 2, H / 2, { align: "center" });

      pdf.setFontSize(11);
      pdf.setTextColor(147, 174, 237);
      pdf.text(`Generated on ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}  ·  ${uploadResult.rows.toLocaleString()} rows  ·  ${uploadResult.columns.length} columns`, W / 2, H / 2 + 14, { align: "center" });

      pdf.setFillColor(255, 255, 255);
      pdf.roundedRect(W / 2 - 30, H / 2 + 28, 60, 10, 5, 5, "F");
      pdf.setFontSize(9);
      pdf.setTextColor(...BLUE);
      pdf.text("Business Analytics Report", W / 2, H / 2 + 34, { align: "center" });

      // ─── Page 2: Executive Summary + Stats ───────────────────────────
      pdf.addPage();
      pdf.setFillColor(...LIGHT);
      pdf.rect(0, 0, W, H, "F");

      pdf.setFontSize(20);
      pdf.setTextColor(...BLUE);
      pdf.setFont("helvetica", "bold");
      pdf.text("Executive Summary", 14, 22);
      pdf.setDrawColor(...BLUE);
      pdf.setLineWidth(0.8);
      pdf.line(14, 25, 80, 25);

      if (localStats) {
        pdf.setFontSize(10);
        pdf.setTextColor(...DARK);
        pdf.setFont("helvetica", "normal");
        const trendStr = localStats.trend === "upward" ? "an upward" : localStats.trend === "downward" ? "a downward" : "a flat";
        const summary = insights?.summary ||
          `The dataset "${uploadResult.datasetName}" contains ${uploadResult.rows.toLocaleString()} records across ${uploadResult.columns.length} columns. ` +
          `Analysis of the primary metric "${primaryColumn}" shows ${trendStr} trend with ${localStats.volatility} volatility. ` +
          `${localStats.anomalyCount > 0 ? `${localStats.anomalyCount} anomalies were detected. ` : ""}` +
          `${localStats.negativeCount > 0 ? `${localStats.negativeCount} negative values were observed. ` : ""}` +
          `${localStats.bullishSignal ? "A bullish moving average crossover was detected." : ""}`;
        const lines = pdf.splitTextToSize(summary, W - 28);
        pdf.text(lines, 14, 34);
      }

      // Stat boxes
      const stats = localStats ? [
        { label: "Mean", value: formatNumber(localStats.mean) },
        { label: "Median", value: formatNumber(localStats.median) },
        { label: "Maximum", value: formatNumber(localStats.max) },
        { label: "Minimum", value: formatNumber(localStats.min) },
        { label: "Std Deviation", value: formatNumber(localStats.stdDev) },
        { label: "Growth Rate", value: localStats.growthRate != null ? formatPercent(localStats.growthRate) : "—" },
      ] : [];

      const boxW = (W - 28 - 10) / 6;
      stats.forEach((s, i) => {
        const x = 14 + i * (boxW + 2);
        pdf.setFillColor(255, 255, 255);
        pdf.roundedRect(x, 58, boxW, 22, 3, 3, "F");
        pdf.setDrawColor(229, 231, 235);
        pdf.roundedRect(x, 58, boxW, 22, 3, 3, "S");
        pdf.setFontSize(8);
        pdf.setTextColor(...GRAY);
        pdf.text(s.label, x + boxW / 2, 65, { align: "center" });
        pdf.setFontSize(13);
        pdf.setTextColor(...BLUE);
        pdf.setFont("helvetica", "bold");
        pdf.text(s.value, x + boxW / 2, 74, { align: "center" });
        pdf.setFont("helvetica", "normal");
      });

      // Local insights
      if (localStats) {
        pdf.setFontSize(13);
        pdf.setTextColor(...BLUE);
        pdf.setFont("helvetica", "bold");
        pdf.text("Auto-Detected Insights", 14, 94);
        pdf.setDrawColor(...BLUE);
        pdf.line(14, 97, 90, 97);

        const bullets = [
          `Trend: ${localStats.trend === "upward" ? "Upward — growth observed in second half of dataset" : localStats.trend === "downward" ? "Downward — decline observed in second half of dataset" : "Flat — minimal change across dataset"}`,
          `Volatility: ${localStats.volatility === "high" ? "High volatility (CV > 30%)" : localStats.volatility === "medium" ? "Medium volatility (CV 10–30%)" : "Low volatility (CV < 10%)"}`,
          `Anomalies: ${localStats.anomalyCount} data point(s) detected beyond ±2σ from mean`,
          localStats.negativeCount > 0 ? `Losses: ${localStats.negativeCount} negative value(s) detected — monitor loss segments` : `No negative values detected`,
          localStats.bullishSignal ? "Moving Average Signal: Bullish — 50 DMA crossed above 200 DMA" : "Moving Average Signal: No bullish crossover detected in dataset",
        ];

        pdf.setFontSize(9);
        pdf.setFont("helvetica", "normal");
        let y = 104;
        bullets.forEach((b) => {
          pdf.setTextColor(...DARK);
          pdf.text("•", 16, y);
          const lines = pdf.splitTextToSize(b, W - 36);
          pdf.text(lines, 22, y);
          y += lines.length * 5 + 2;
        });
      }

      addFooter(2);

      // ─── Page 3: Chart ───────────────────────────────────────────────
      if (chartRef.current) {
        pdf.addPage();
        pdf.setFillColor(255, 255, 255);
        pdf.rect(0, 0, W, H, "F");

        pdf.setFontSize(20);
        pdf.setTextColor(...BLUE);
        pdf.setFont("helvetica", "bold");
        pdf.text(`Chart: ${primaryColumn}`, 14, 22);
        pdf.setDrawColor(...BLUE);
        pdf.setLineWidth(0.8);
        pdf.line(14, 25, 80, 25);

        try {
          const canvas = await html2canvas(chartRef.current, {
            scale: 2.5,
            useCORS: true,
            logging: false,
            backgroundColor: "#ffffff",
          });
          const imgData = canvas.toDataURL("image/png");
          const imgH = (canvas.height * (W - 28)) / canvas.width;
          pdf.addImage(imgData, "PNG", 14, 32, W - 28, Math.min(imgH, H - 50));
        } catch {
          pdf.setFontSize(10);
          pdf.setTextColor(...GRAY);
          pdf.text("Chart capture unavailable.", 14, 40);
        }
        addFooter(3);
      }

      // ─── Page 4: AI Insights + Strategies ────────────────────────────
      pdf.addPage();
      pdf.setFillColor(...LIGHT);
      pdf.rect(0, 0, W, H, "F");

      pdf.setFontSize(20);
      pdf.setTextColor(...BLUE);
      pdf.setFont("helvetica", "bold");
      pdf.text("AI Insights & Recommendations", 14, 22);
      pdf.setDrawColor(...BLUE);
      pdf.line(14, 25, 110, 25);

      let yPos = 34;

      const renderSection = (title: string, items: string[], color: readonly [number, number, number]) => {
        pdf.setFontSize(12);
        pdf.setTextColor(...color);
        pdf.setFont("helvetica", "bold");
        pdf.text(title, 14, yPos);
        yPos += 6;
        pdf.setFontSize(9);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(...DARK);
        items.slice(0, 5).forEach((item) => {
          if (yPos > H - 20) return;
          pdf.text("•", 16, yPos);
          const lines = pdf.splitTextToSize(item, W / 2 - 30);
          pdf.text(lines, 22, yPos);
          yPos += lines.length * 4.5 + 1.5;
        });
        yPos += 4;
      };

      if (insights) {
        if (insights.summary) {
          pdf.setFontSize(9);
          pdf.setFont("helvetica", "italic");
          pdf.setTextColor(...GRAY);
          const summaryLines = pdf.splitTextToSize(insights.summary, W - 28);
          pdf.text(summaryLines, 14, yPos);
          yPos += summaryLines.length * 4.5 + 6;
        }
        if (insights.keyInsights?.length) renderSection("Key Insights", insights.keyInsights, BLUE);
        if (insights.trends?.length) renderSection("Trends", insights.trends, [5, 150, 105]);
      }

      yPos = 34;
      const rx = W / 2 + 4;

      const renderRightSection = (title: string, items: string[], color: readonly [number, number, number]) => {
        pdf.setFontSize(12);
        pdf.setTextColor(...color);
        pdf.setFont("helvetica", "bold");
        pdf.text(title, rx, yPos);
        yPos += 6;
        pdf.setFontSize(9);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(...DARK);
        items.slice(0, 4).forEach((item) => {
          if (yPos > H - 20) return;
          pdf.text("•", rx + 2, yPos);
          const lines = pdf.splitTextToSize(item, W / 2 - 22);
          pdf.text(lines, rx + 8, yPos);
          yPos += lines.length * 4.5 + 1.5;
        });
        yPos += 4;
      };

      const strategies = ["Focus on profitable periods — maximize during uptrend", "Reduce loss segments — investigate negative periods", "Optimize operational costs during high-volatility phases"];
      const techniques = ["Moving averages (50 & 200 DMA) for trend confirmation", "Trend analysis to identify growth/decline phases", "Outlier detection using ±2σ standard deviation"];
      const recommendations = ["Inventory optimization aligned with demand trends", "Dynamic pricing strategy in high-volatility periods", "Cost control during downward trend segments"];

      if (insights?.pros?.length) renderRightSection("Strengths", insights.pros, [5, 150, 105]);
      if (insights?.cons?.length) renderRightSection("Risks", insights.cons, [220, 38, 38]);
      renderRightSection("Strategies", strategies, BLUE);
      renderRightSection("Techniques", techniques, [109, 40, 217]);
      renderRightSection("Recommendations", recommendations, [234, 88, 12]);

      pdf.setDrawColor(229, 231, 235);
      pdf.line(W / 2, 28, W / 2, H - 14);

      addFooter(4);

      // ─── Page 5: Conclusion ───────────────────────────────────────────
      pdf.addPage();
      pdf.setFillColor(...LIGHT);
      pdf.rect(0, 0, W, H, "F");

      pdf.setFontSize(20);
      pdf.setTextColor(...BLUE);
      pdf.setFont("helvetica", "bold");
      pdf.text("Conclusion", 14, 22);
      pdf.setDrawColor(...BLUE);
      pdf.line(14, 25, 55, 25);

      pdf.setFontSize(10);
      pdf.setTextColor(...DARK);
      pdf.setFont("helvetica", "normal");
      const conclusion =
        `This report analyzed the "${uploadResult.datasetName}" dataset containing ${uploadResult.rows.toLocaleString()} records. ` +
        (localStats
          ? `The primary metric "${primaryColumn}" demonstrated a ${localStats.trend} trend with ${localStats.volatility} volatility. ` +
            `Statistical analysis revealed a mean of ${formatNumber(localStats.mean)}, standard deviation of ${formatNumber(localStats.stdDev)}, ` +
            `and a range of ${formatNumber(localStats.min)} to ${formatNumber(localStats.max)}. ` +
            `${localStats.anomalyCount > 0 ? `${localStats.anomalyCount} anomaly(ies) were identified for further investigation. ` : ""}` +
            `${localStats.growthRate != null ? `Overall growth rate from start to end was ${formatPercent(localStats.growthRate)}. ` : ""}`
          : "") +
        `The insights generated provide a data-driven foundation for strategic decision-making and operational optimization.`;
      const concLines = pdf.splitTextToSize(conclusion, W - 28);
      pdf.text(concLines, 14, 34);

      pdf.setFontSize(9);
      pdf.setTextColor(...GRAY);
      pdf.text("Generated by Financial Insight Pro · Powered by AI Analytics", W / 2, H - 20, { align: "center" });

      addFooter(5);

      pdf.save(`${uploadResult.datasetName.replace(/\s+/g, "_")}_report.pdf`);
    } catch (err) {
      console.error("PDF export failed", err);
    } finally {
      setIsDownloadingPdf(false);
    }
  }, [uploadResult, localStats, insights, primaryColumn]);

  const handleReset = useCallback(() => {
    setUploadResult(null);
    setInsights(null);
    setPrimaryColumn("");
    setActiveTab("chart");
    setUploadError(null);
  }, []);

  const tabs: { id: Tab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: "chart", label: "Chart & Forecast", icon: TrendingUp },
    { id: "insights", label: "AI Insights", icon: Sparkles },
  ];

  return (
    <div className="min-h-screen" style={{ background: "#f8fafc" }}>
      {/* ── Header ── */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-md">
              <BarChart2 className="w-4 h-4 text-white" />
            </div>
            <span className="text-base font-bold text-gray-900">Financial Insight Pro</span>
            {uploadResult && (
              <span className="ml-1 text-sm text-gray-400">· {uploadResult.datasetName}</span>
            )}
          </div>
          {uploadResult && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadPdf}
                disabled={isDownloadingPdf}
                className={cn(
                  "flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border transition-all shadow-sm",
                  isDownloadingPdf
                    ? "opacity-60 cursor-wait border-gray-200 text-gray-400 bg-gray-50"
                    : "border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100 hover:border-blue-400",
                )}
              >
                <Download className="w-3.5 h-3.5" />
                {isDownloadingPdf ? "Generating..." : "Export PDF"}
              </button>
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-gray-200 text-gray-600 bg-white hover:bg-gray-50 transition-all shadow-sm"
              >
                <RefreshCw className="w-3.5 h-3.5" /> New File
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <AnimatePresence mode="wait">
          {!uploadResult ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-xl mx-auto mt-10"
            >
              <div className="text-center mb-8">
                <div className="w-16 h-16 mx-auto bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-lg mb-5">
                  <UploadCloud className="w-8 h-8 text-white" />
                </div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Business Financial Analytics</h1>
                <p className="text-gray-500">Upload any CSV to generate interactive dashboards, AI insights, and professional PDF reports.</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-lg">
                <FileUpload onUpload={handleUpload} isLoading={isUploading} />
                {uploadError && <p className="mt-3 text-sm text-red-600 text-center">{uploadError}</p>}
              </div>
              <div className="grid grid-cols-3 gap-3 mt-5">
                {[
                  { icon: TrendingUp, title: "Forecast Charts", desc: "Linear regression + moving averages" },
                  { icon: Sparkles, title: "AI Insights", desc: "GPT-powered trend analysis" },
                  { icon: FileText, title: "PDF Reports", desc: "5-section professional export" },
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
          ) : (
            <motion.div
              key="dashboard"
              ref={dashboardRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-5"
            >
              {/* Statistics strip */}
              {localStats && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  <StatCard label="Mean" value={formatNumber(localStats.mean)} color="text-blue-700" />
                  <StatCard label="Median" value={formatNumber(localStats.median)} color="text-indigo-700" />
                  <StatCard label="Maximum" value={formatNumber(localStats.max)} color="text-green-700" />
                  <StatCard label="Minimum" value={formatNumber(localStats.min)} color="text-orange-600" />
                  <StatCard label="Std Deviation" value={formatNumber(localStats.stdDev)} sub={`${localStats.volatility} volatility`} color="text-violet-700" />
                  <StatCard
                    label="Growth Rate"
                    value={localStats.growthRate != null ? formatPercent(localStats.growthRate) : "—"}
                    sub={localStats.trend + " trend"}
                    color={localStats.trend === "upward" ? "text-green-700" : localStats.trend === "downward" ? "text-red-600" : "text-gray-600"}
                  />
                </div>
              )}

              {/* Anomaly / signal badges */}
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
                        activeTab === id
                          ? "bg-blue-600 text-white shadow-sm"
                          : "text-gray-500 hover:text-gray-700 hover:bg-gray-50",
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {label}
                    </button>
                  ))}
                </div>
                {activeTab === "chart" && uploadResult.numericColumns.length > 1 && (
                  <ColumnSelector columns={uploadResult.numericColumns} selected={primaryColumn} onChange={setPrimaryColumn} />
                )}
              </div>

              {/* Tab content */}
              <AnimatePresence mode="wait">
                {activeTab === "chart" && (
                  <motion.div key="chart" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} transition={{ duration: 0.2 }}>
                    <div ref={chartRef}>
                      {uploadResult.numericColumns.length > 0 ? (
                        <MainChart
                          data={uploadResult.data}
                          dateColumn={uploadResult.dateColumn ?? null}
                          primaryColumn={primaryColumn || uploadResult.numericColumns[0]}
                          numericColumns={uploadResult.numericColumns}
                          showForecast
                        />
                      ) : (
                        <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
                          <BarChart2 className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                          <p className="text-sm text-gray-500 font-medium">No numeric columns detected</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {activeTab === "insights" && (
                  <motion.div key="insights" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} transition={{ duration: 0.2 }}>
                    <InsightsPanel
                      insights={insights}
                      localStats={localStats}
                      primaryColumn={primaryColumn}
                      isLoading={isGeneratingInsights}
                      onGenerate={handleGenerateInsights}
                      hasData={!!uploadResult}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
