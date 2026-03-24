import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  UploadCloud,
  BarChart2,
  Download,
  RefreshCw,
  FileText,
  TrendingUp,
  Database,
} from "lucide-react";
import { FileUpload } from "@/components/dashboard/file-upload";
import { MetricsBar } from "@/components/dashboard/metrics-bar";
import { MainChart } from "@/components/dashboard/main-chart";
import { InsightsPanel } from "@/components/dashboard/insights-panel";
import { DataTable } from "@/components/dashboard/data-table";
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

type Tab = "chart" | "table" | "insights";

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
    if (!uploadResult || !dashboardRef.current) return;
    setIsDownloadingPdf(true);
    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: html2canvas } = await import("html2canvas");
      const canvas = await html2canvas(dashboardRef.current, {
        scale: 1.5,
        useCORS: true,
        logging: false,
        backgroundColor: "#f8fafc",
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.setFontSize(18);
      pdf.setTextColor(30, 64, 175);
      pdf.text(`Financial Insight Pro: ${uploadResult.datasetName}`, 14, 14);
      pdf.setFontSize(9);
      pdf.setTextColor(100, 116, 139);
      pdf.text(`Generated ${new Date().toLocaleDateString()} · ${uploadResult.rows} rows`, 14, 21);
      pdf.addImage(imgData, "PNG", 0, 28, pdfWidth, Math.min(pdfHeight, 180));
      pdf.save(`${uploadResult.datasetName.replace(/\s+/g, "_")}_report.pdf`);
    } catch (err) {
      console.error("PDF export failed", err);
    } finally {
      setIsDownloadingPdf(false);
    }
  }, [uploadResult]);

  const handleReset = useCallback(() => {
    setUploadResult(null);
    setInsights(null);
    setPrimaryColumn("");
    setActiveTab("chart");
    setUploadError(null);
  }, []);

  const tabs: { id: Tab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: "chart", label: "Chart", icon: TrendingUp },
    { id: "table", label: "Data Table", icon: Database },
    { id: "insights", label: "AI Insights", icon: BarChart2 },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* ── Header ── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-md">
              <BarChart2 className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="text-base font-bold text-gray-900 font-display leading-none">Financial Insight Pro</span>
              {uploadResult && (
                <span className="ml-2 text-xs text-gray-400 font-sans font-normal">· {uploadResult.datasetName}</span>
              )}
            </div>
          </div>
          {uploadResult && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadPdf}
                disabled={isDownloadingPdf}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all",
                  isDownloadingPdf
                    ? "opacity-60 cursor-wait border-gray-200 text-gray-400"
                    : "border-blue-200 text-blue-700 hover:bg-blue-50 hover:border-blue-300",
                )}
              >
                <Download className="w-3.5 h-3.5" />
                {isDownloadingPdf ? "Exporting..." : "Export PDF"}
              </button>
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" /> New File
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* ── Upload section ── */}
        <AnimatePresence mode="wait">
          {!uploadResult ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-xl mx-auto mt-12"
            >
              <div className="text-center mb-8">
                <div className="w-16 h-16 mx-auto bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-lg mb-5">
                  <UploadCloud className="w-8 h-8 text-white" />
                </div>
                <h1 className="text-3xl font-bold text-gray-900 font-display mb-2">Business Financial Analytics</h1>
                <p className="text-gray-500 text-base">
                  Upload any CSV file to instantly generate interactive dashboards, AI insights, and PDF reports.
                </p>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <FileUpload onUpload={handleUpload} isLoading={isUploading} />
                {uploadError && (
                  <p className="mt-3 text-sm text-red-600 text-center">{uploadError}</p>
                )}
              </div>
              <div className="grid grid-cols-3 gap-3 mt-6">
                {[
                  { icon: BarChart2, title: "Interactive Charts", desc: "Time-series, brush zoom, moving averages" },
                  { icon: FileText, title: "AI Insights", desc: "GPT-powered analysis of your data" },
                  { icon: Download, title: "PDF Reports", desc: "One-click export of your dashboard" },
                ].map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <div key={feat.title} className="text-center p-4 bg-white border border-gray-200 rounded-xl">
                      <div className="w-9 h-9 mx-auto bg-blue-50 rounded-xl flex items-center justify-center mb-2.5">
                        <Icon className="w-4.5 h-4.5 text-blue-600" />
                      </div>
                      <p className="text-xs font-semibold text-gray-800">{feat.title}</p>
                      <p className="text-[11px] text-gray-400 mt-1 leading-snug">{feat.desc}</p>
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
              {/* Metrics bar */}
              <MetricsBar
                metrics={uploadResult.metrics}
                rows={uploadResult.rows}
                numericColumns={uploadResult.numericColumns}
                categoryColumns={uploadResult.categoryColumns}
                hasDateColumn={uploadResult.hasDateColumn}
              />

              {/* Tab bar + column selector */}
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
                  {tabs.map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      onClick={() => {
                        setActiveTab(id);
                        if (id === "insights" && !insights && !isGeneratingInsights) {
                          handleGenerateInsights();
                        }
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
                  <ColumnSelector
                    columns={uploadResult.numericColumns}
                    selected={primaryColumn}
                    onChange={setPrimaryColumn}
                  />
                )}
              </div>

              {/* Tab content */}
              <AnimatePresence mode="wait">
                {activeTab === "chart" && (
                  <motion.div
                    key="chart"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {uploadResult.numericColumns.length > 0 ? (
                      <MainChart
                        data={uploadResult.data}
                        dateColumn={uploadResult.dateColumn ?? null}
                        primaryColumn={primaryColumn || uploadResult.numericColumns[0]}
                        numericColumns={uploadResult.numericColumns}
                      />
                    ) : (
                      <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
                        <BarChart2 className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                        <p className="text-sm text-gray-500 font-medium">No numeric columns detected</p>
                        <p className="text-xs text-gray-400 mt-1">Upload a CSV with at least one numeric column to view charts</p>
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === "table" && (
                  <motion.div
                    key="table"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <DataTable
                      data={uploadResult.data}
                      columns={uploadResult.columns}
                    />
                  </motion.div>
                )}

                {activeTab === "insights" && (
                  <motion.div
                    key="insights"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <InsightsPanel
                      insights={insights}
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
