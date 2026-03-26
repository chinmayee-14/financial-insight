import { useState, useCallback, useRef, useMemo } from "react";
import { motion } from "framer-motion";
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

function computeLocalStats(data: Record<string, unknown>[], col: string): LocalStats {
  const vals = data
    .map((r) => parseFloat(String(r[col] ?? "").replace(/[$,%]/g, "")))
    .filter((v) => !isNaN(v));
  if (!vals.length) {
    return { mean: 0, median: 0, max: 0, min: 0, stdDev: 0, growthRate: null, anomalyCount: 0, negativeCount: 0, trend: "flat", volatility: "low", bullishSignal: false };
  }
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

function StatCard({ label, value, sub, color }: { label: string; value: string; sub?: string; color: string }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col gap-1">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
      <p className={`text-xl font-bold ${color}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 capitalize">{sub}</p>}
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

  // chartRef is always valid because chart is never unmounted (CSS show/hide)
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
      setInsights(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingInsights(false);
    }
  }, [uploadResult]);

  // ── PDF Export ──────────────────────────────────────────────────────────────
  const handleDownloadPdf = useCallback(async () => {
    if (!uploadResult) return;
    setIsDownloadingPdf(true);
    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: html2canvas } = await import("html2canvas");

      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const W = pdf.internal.pageSize.getWidth();  // 297
      const H = pdf.internal.pageSize.getHeight(); // 210
      const MARGIN = 14;
      const CONTENT_W = W - MARGIN * 2;
      const BLUE = [30, 64, 175] as [number, number, number];
      const DARK = [17, 24, 39] as [number, number, number];
      const GRAY = [107, 114, 128] as [number, number, number];
      const LIGHT_BG = [248, 250, 252] as [number, number, number];
      const GREEN = [5, 150, 105] as [number, number, number];
      const RED = [220, 38, 38] as [number, number, number];

      const safeText = (text: string, maxW: number, x: number, y: number, opts?: { align?: "center" | "left" | "right" }) => {
        const lines = pdf.splitTextToSize(text, maxW);
        pdf.text(lines, x, y, opts);
        return lines.length;
      };

      const footer = (page: number) => {
        pdf.setDrawColor(229, 231, 235);
        pdf.setLineWidth(0.3);
        pdf.line(MARGIN, H - 10, W - MARGIN, H - 10);
        pdf.setFontSize(7.5);
        pdf.setTextColor(...GRAY);
        pdf.text(`Financial Insight Pro  ·  ${uploadResult.datasetName}  ·  Page ${page}`, W / 2, H - 5, { align: "center" });
      };

      // ── Page 1: Cover ─────────────────────────────────────────────────────
      pdf.setFillColor(...BLUE);
      pdf.rect(0, 0, W, H, "F");

      pdf.setFontSize(44);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(255, 255, 255);
      pdf.text("Financial Insight Pro", W / 2, H / 2 - 24, { align: "center" });

      pdf.setFontSize(19);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(196, 213, 255);
      pdf.text(uploadResult.datasetName, W / 2, H / 2 - 4, { align: "center" });

      pdf.setFontSize(10);
      pdf.setTextColor(147, 174, 237);
      pdf.text(
        `Generated ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}  ·  ${uploadResult.rows.toLocaleString()} rows  ·  ${uploadResult.columns.length} columns`,
        W / 2, H / 2 + 10, { align: "center" }
      );

      pdf.setFillColor(255, 255, 255);
      pdf.roundedRect(W / 2 - 32, H / 2 + 22, 64, 11, 5.5, 5.5, "F");
      pdf.setFontSize(8.5);
      pdf.setTextColor(...BLUE);
      pdf.text("Business Analytics Report", W / 2, H / 2 + 29, { align: "center" });

      // ── Page 2: Stats + Auto-Insights ─────────────────────────────────────
      pdf.addPage();
      pdf.setFillColor(...LIGHT_BG);
      pdf.rect(0, 0, W, H, "F");

      let yL = MARGIN + 8;

      pdf.setFontSize(18);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(...BLUE);
      pdf.text("Executive Summary", MARGIN, yL);
      yL += 4;
      pdf.setDrawColor(...BLUE);
      pdf.setLineWidth(0.7);
      pdf.line(MARGIN, yL, 90, yL);
      yL += 7;

      // Summary paragraph
      const summaryText = insights?.summary ||
        `The dataset "${uploadResult.datasetName}" has ${uploadResult.rows.toLocaleString()} records across ${uploadResult.columns.length} columns. ` +
        (localStats ? `"${primaryColumn}" shows a ${localStats.trend} trend with ${localStats.volatility} volatility. ` +
          (localStats.anomalyCount > 0 ? `${localStats.anomalyCount} anomaly(ies) detected. ` : "") +
          (localStats.bullishSignal ? "Bullish MA crossover signal detected." : "") : "");

      pdf.setFontSize(9.5);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(...DARK);
      const summaryLines = pdf.splitTextToSize(summaryText, CONTENT_W);
      pdf.text(summaryLines, MARGIN, yL);
      yL += summaryLines.length * 5 + 6;

      // Stat boxes (6 across)
      if (localStats) {
        const statItems = [
          { label: "Mean", value: formatNumber(localStats.mean) },
          { label: "Median", value: formatNumber(localStats.median) },
          { label: "Maximum", value: formatNumber(localStats.max) },
          { label: "Minimum", value: formatNumber(localStats.min) },
          { label: "Std Deviation", value: formatNumber(localStats.stdDev) },
          { label: "Growth Rate", value: localStats.growthRate != null ? formatPercent(localStats.growthRate) : "—" },
        ];
        const bW = (CONTENT_W - 5 * 3) / 6;
        const bH = 18;
        statItems.forEach((s, i) => {
          const bX = MARGIN + i * (bW + 3);
          pdf.setFillColor(255, 255, 255);
          pdf.setDrawColor(229, 231, 235);
          pdf.setLineWidth(0.3);
          pdf.roundedRect(bX, yL, bW, bH, 2.5, 2.5, "FD");
          pdf.setFontSize(7);
          pdf.setTextColor(...GRAY);
          pdf.setFont("helvetica", "normal");
          pdf.text(s.label.toUpperCase(), bX + bW / 2, yL + 5.5, { align: "center" });
          pdf.setFontSize(12);
          pdf.setTextColor(...BLUE);
          pdf.setFont("helvetica", "bold");
          pdf.text(s.value, bX + bW / 2, yL + 13, { align: "center" });
        });
        yL += bH + 7;

        // Auto-insights header
        pdf.setFontSize(13);
        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(...BLUE);
        pdf.text("Auto-Detected Insights", MARGIN, yL);
        yL += 4;
        pdf.setDrawColor(...BLUE);
        pdf.setLineWidth(0.5);
        pdf.line(MARGIN, yL, 90, yL);
        yL += 6;

        const bullets = [
          `Trend: ${localStats.trend === "upward" ? "Upward — second half of data outperforms first half" : localStats.trend === "downward" ? "Downward — second half underperforms first half" : "Flat — minimal change across dataset"}`,
          `Volatility: ${localStats.volatility === "high" ? "High (CV > 30%) — large swings detected" : localStats.volatility === "medium" ? "Medium (CV 10–30%) — moderate variability" : "Low (CV < 10%) — stable values"}`,
          `Anomalies: ${localStats.anomalyCount > 0 ? `${localStats.anomalyCount} outlier(s) found beyond ±2σ` : "None — all values within normal ±2σ bounds"}`,
          localStats.negativeCount > 0 ? `Losses: ${localStats.negativeCount} negative value(s) in "${primaryColumn}"` : `No negative values detected`,
          localStats.bullishSignal ? "Signal: Bullish — 50 DMA crossed above 200 DMA (golden cross)" : "Signal: No bullish 50/200 DMA crossover detected",
          localStats.growthRate != null ? `Overall growth from start to end: ${formatPercent(localStats.growthRate)}` : "Growth rate: insufficient data",
        ];

        pdf.setFontSize(9);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(...DARK);
        for (const b of bullets) {
          if (yL > H - 16) break;
          const lines = pdf.splitTextToSize(b, CONTENT_W - 8);
          pdf.text("•", MARGIN + 2, yL);
          pdf.text(lines, MARGIN + 7, yL);
          yL += lines.length * 4.8 + 1.5;
        }
      }

      footer(2);

      // ── Page 3: Chart (always captured — chart is always mounted) ─────────
      pdf.addPage();
      pdf.setFillColor(255, 255, 255);
      pdf.rect(0, 0, W, H, "F");

      pdf.setFontSize(18);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(...BLUE);
      pdf.text(`Chart: ${primaryColumn}`, MARGIN, MARGIN + 8);
      pdf.setDrawColor(...BLUE);
      pdf.setLineWidth(0.7);
      pdf.line(MARGIN, MARGIN + 11, 80, MARGIN + 11);

      if (chartRef.current) {
        try {
          // Give browser a frame to ensure chart is fully painted
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          const canvas = await html2canvas(chartRef.current, {
            scale: 3,
            useCORS: true,
            logging: false,
            backgroundColor: "#ffffff",
            allowTaint: true,
          });
          const imgData = canvas.toDataURL("image/png");
          const imgW = CONTENT_W;
          const imgH = Math.min((canvas.height / canvas.width) * imgW, H - 44);
          pdf.addImage(imgData, "PNG", MARGIN, MARGIN + 16, imgW, imgH);
        } catch (e) {
          pdf.setFontSize(9);
          pdf.setTextColor(...GRAY);
          pdf.text("Chart capture failed — please try again.", MARGIN, MARGIN + 22);
        }
      } else {
        pdf.setFontSize(9);
        pdf.setTextColor(...GRAY);
        pdf.text("Chart not rendered.", MARGIN, MARGIN + 22);
      }

      footer(3);

      // ── Page 4: AI Insights ───────────────────────────────────────────────
      pdf.addPage();
      pdf.setFillColor(...LIGHT_BG);
      pdf.rect(0, 0, W, H, "F");

      pdf.setFontSize(18);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(...BLUE);
      pdf.text("AI Insights & Recommendations", MARGIN, MARGIN + 8);
      pdf.setDrawColor(...BLUE);
      pdf.setLineWidth(0.7);
      pdf.line(MARGIN, MARGIN + 11, 110, MARGIN + 11);

      const COL_W = (CONTENT_W - 6) / 2;
      const COL_R = MARGIN + COL_W + 6;

      // Left column
      let yLeft = MARGIN + 18;

      const writeSection = (
        title: string,
        items: string[],
        x: number,
        y: number,
        colW: number,
        titleColor: [number, number, number],
      ): number => {
        if (y > H - 20) return y;
        pdf.setFontSize(11);
        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(...titleColor);
        pdf.text(title, x, y);
        y += 3.5;
        pdf.setDrawColor(...titleColor);
        pdf.setLineWidth(0.3);
        pdf.line(x, y, x + 40, y);
        y += 4;
        pdf.setFontSize(8.5);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(...DARK);
        for (const item of items.slice(0, 5)) {
          if (y > H - 16) break;
          const wrapped = pdf.splitTextToSize(item, colW - 8);
          pdf.text("•", x + 1, y);
          pdf.text(wrapped, x + 6, y);
          y += wrapped.length * 4.3 + 1.5;
        }
        return y + 4;
      };

      if (insights?.summary) {
        pdf.setFontSize(8.5);
        pdf.setFont("helvetica", "italic");
        pdf.setTextColor(...GRAY);
        const sLines = pdf.splitTextToSize(insights.summary, COL_W);
        pdf.text(sLines, MARGIN, yLeft);
        yLeft += sLines.length * 4.3 + 5;
      }
      if (insights?.keyInsights?.length) yLeft = writeSection("Key Insights", insights.keyInsights, MARGIN, yLeft, COL_W, BLUE);
      if (insights?.trends?.length) yLeft = writeSection("Trends", insights.trends, MARGIN, yLeft, COL_W, GREEN);

      // Right column
      let yRight = MARGIN + 18;

      const strategies = [
        "Focus on profitable periods — maximize during uptrend segments",
        "Reduce loss segments — investigate and address negative periods",
        "Optimize operational costs during high-volatility phases",
      ];
      const techniques = [
        "Moving averages (50 & 200 DMA) for trend confirmation",
        "Linear regression forecasting for near-term projections",
        "Outlier detection using ±2σ standard deviation boundaries",
      ];
      const recommendations = [
        "Inventory optimization — align stock with demand trend",
        "Dynamic pricing — leverage high-volatility periods for margins",
        "Cost control — monitor spend during downward trend phases",
      ];

      if (insights?.pros?.length) yRight = writeSection("Strengths", insights.pros, COL_R, yRight, COL_W, GREEN);
      if (insights?.cons?.length) yRight = writeSection("Risks", insights.cons, COL_R, yRight, COL_W, RED);
      yRight = writeSection("Strategies", strategies, COL_R, yRight, COL_W, BLUE);
      yRight = writeSection("Techniques", techniques, COL_R, yRight, COL_W, [109, 40, 217]);
      writeSection("Recommendations", recommendations, COL_R, yRight, COL_W, [180, 83, 9]);

      // Divider between columns
      pdf.setDrawColor(229, 231, 235);
      pdf.setLineWidth(0.3);
      pdf.line(MARGIN + COL_W + 3, MARGIN + 15, MARGIN + COL_W + 3, H - 14);

      footer(4);

      // ── Page 5: Conclusion ────────────────────────────────────────────────
      pdf.addPage();
      pdf.setFillColor(...LIGHT_BG);
      pdf.rect(0, 0, W, H, "F");

      let yC = MARGIN + 8;
      pdf.setFontSize(18);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(...BLUE);
      pdf.text("Conclusion", MARGIN, yC);
      yC += 4;
      pdf.setDrawColor(...BLUE);
      pdf.setLineWidth(0.7);
      pdf.line(MARGIN, yC, 60, yC);
      yC += 8;

      const conclusionText =
        `This report analyzed "${uploadResult.datasetName}" — ${uploadResult.rows.toLocaleString()} records, ${uploadResult.columns.length} columns. ` +
        (localStats
          ? `The "${primaryColumn}" metric showed a ${localStats.trend} trend with ${localStats.volatility} volatility (CV: ${Math.round((localStats.stdDev / Math.abs(localStats.mean || 1)) * 100)}%). ` +
            `Range: ${formatNumber(localStats.min)} to ${formatNumber(localStats.max)}, mean ${formatNumber(localStats.mean)}, σ ${formatNumber(localStats.stdDev)}. ` +
            (localStats.anomalyCount > 0 ? `${localStats.anomalyCount} statistical anomaly(ies) identified. ` : "") +
            (localStats.growthRate != null ? `Total growth: ${formatPercent(localStats.growthRate)}. ` : "")
          : "") +
        "These findings provide a data-driven foundation for strategic decisions and operational improvements.";

      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(...DARK);
      const cLines = pdf.splitTextToSize(conclusionText, CONTENT_W);
      pdf.text(cLines, MARGIN, yC);
      yC += cLines.length * 5 + 8;

      // Statistical summary table
      if (localStats) {
        pdf.setFontSize(12);
        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(...BLUE);
        pdf.text("Statistical Summary", MARGIN, yC);
        yC += 4;
        pdf.setDrawColor(...BLUE);
        pdf.line(MARGIN, yC, 75, yC);
        yC += 6;

        const rows2 = [
          ["Metric", "Column", "Value"],
          ["Mean", primaryColumn, formatNumber(localStats.mean)],
          ["Median", primaryColumn, formatNumber(localStats.median)],
          ["Maximum", primaryColumn, formatNumber(localStats.max)],
          ["Minimum", primaryColumn, formatNumber(localStats.min)],
          ["Std Deviation", primaryColumn, formatNumber(localStats.stdDev)],
          ["Growth Rate", primaryColumn, localStats.growthRate != null ? formatPercent(localStats.growthRate) : "—"],
          ["Anomalies", primaryColumn, String(localStats.anomalyCount)],
          ["Negative Values", primaryColumn, String(localStats.negativeCount)],
        ];

        const cellW = [60, 80, 50];
        const cellH = 8;
        rows2.forEach((row, ri) => {
          const isHeader = ri === 0;
          if (isHeader) {
            pdf.setFillColor(...BLUE);
            pdf.rect(MARGIN, yC, cellW[0] + cellW[1] + cellW[2], cellH, "F");
          } else {
            pdf.setFillColor(ri % 2 === 0 ? 255 : 245, ri % 2 === 0 ? 255 : 247, ri % 2 === 0 ? 255 : 255);
            pdf.rect(MARGIN, yC, cellW[0] + cellW[1] + cellW[2], cellH, "F");
          }
          pdf.setFontSize(8.5);
          pdf.setFont("helvetica", isHeader ? "bold" : "normal");
          if (isHeader) {
            pdf.setTextColor(255, 255, 255);
          } else {
            pdf.setTextColor(...DARK);
          }
          let cx = MARGIN + 2;
          row.forEach((cell, ci) => {
            pdf.text(cell, cx, yC + 5.5);
            cx += cellW[ci];
          });
          yC += cellH;
        });
      }

      pdf.setFontSize(8.5);
      pdf.setTextColor(...GRAY);
      pdf.text("Generated by Financial Insight Pro · Powered by AI Analytics", W / 2, H - 20, { align: "center" });

      footer(5);

      pdf.save(`${uploadResult.datasetName.replace(/[^a-z0-9]/gi, "_")}_report.pdf`);
    } catch (err) {
      console.error("PDF export failed:", err);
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
                {isDownloadingPdf ? "Generating PDF..." : "Export PDF"}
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
        )}

        {/* Dashboard — always keep chart mounted so ref & filter state survive tab switches */}
        {uploadResult && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">

            {/* Stats strip */}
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
                <ColumnSelector columns={uploadResult.numericColumns} selected={primaryColumn} onChange={setPrimaryColumn} />
              )}
            </div>

            {/*
              IMPORTANT: Both panels are always rendered — just CSS show/hide.
              This ensures:
              - Chart filter state (1M/3M/6M) persists across tab switches
              - chartRef.current is always valid for PDF capture
              - Insights data is preserved when switching back
            */}
            <div style={{ display: activeTab === "chart" ? "block" : "none" }}>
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
            </div>

            <div style={{ display: activeTab === "insights" ? "block" : "none" }}>
              <InsightsPanel
                insights={insights}
                localStats={localStats}
                primaryColumn={primaryColumn}
                isLoading={isGeneratingInsights}
                onGenerate={handleGenerateInsights}
                hasData={!!uploadResult}
              />
            </div>

          </motion.div>
        )}
      </main>
    </div>
  );
}
