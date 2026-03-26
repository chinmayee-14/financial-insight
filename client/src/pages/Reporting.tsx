import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Link } from "wouter";
import { 
  ArrowLeft, 
  FileText, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  Sparkles,
  Zap,
  Calendar,
  Download,
  Activity,
  ChevronRight,
  TrendingUp,
  BarChart3
} from "lucide-react";
import { useState, useRef } from "react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from 'xlsx';
import { useToast } from "@/hooks/use-toast";
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend,
  PointElement,
  LineElement,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { motion, AnimatePresence } from "framer-motion";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Reporting() {
  const { toast } = useToast();
  const [isUploaded, setIsUploaded] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [showOptimizedMsg, setShowOptimizedMsg] = useState(false);
  const [showForecast, setShowForecast] = useState(false);
  const [fileName, setFileName] = useState("");
  const [timeRange, setTimeRange] = useState("6m");
  const [selectedMetric, setSelectedMetric] = useState("revenue");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const role = "Admin";

  const kpis = [
    { metric: "Revenue Growth %", current: "24%", previous: "18%", change: "+6%", status: "positive" },
    { metric: "Conversion Rate", current: "42%", previous: "38%", change: "+4%", status: "positive" },
    { metric: "CAC", current: "$124", previous: "$142", change: "-12.6%", status: "positive" },
    { metric: "Inventory Turnover", current: "8.4x", previous: "7.2x", change: "+1.2x", status: "positive" },
    { metric: "Profit Margin", current: "32%", previous: "29%", change: "+3%", status: "positive" },
    { metric: "CLV", current: "$4,820", previous: "$4,150", change: "+16%", status: "positive" }
  ];

  const chartDataActuals = {
    labels: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'],
    datasets: [
      {
        label: 'Actual Revenue',
        data: [65000, 80000, 72000, 90000, 85000, 95000],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: (context: any) => {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return null;
          const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
          gradient.addColorStop(0, 'rgba(59, 130, 246, 0)');
          gradient.addColorStop(1, 'rgba(59, 130, 246, 0.2)');
          return gradient;
        },
        fill: true,
        tension: 0.4,
        pointRadius: 6,
        pointBackgroundColor: '#fff',
        pointBorderColor: 'rgb(59, 130, 246)',
        pointBorderWidth: 2,
        pointHoverRadius: 8,
        pointHoverBackgroundColor: 'rgb(59, 130, 246)',
        pointHoverBorderColor: '#fff',
        pointHoverBorderWidth: 2,
      }
    ],
  };

  const chartDataForecast = {
    labels: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'],
    datasets: [
      {
        label: 'Forecast Revenue',
        data: [68000, 82000, 75000, 94000, 89000, 98000],
        borderColor: 'rgb(99, 102, 241)',
        backgroundColor: (context: any) => {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return null;
          const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
          gradient.addColorStop(0, 'rgba(99, 102, 241, 0)');
          gradient.addColorStop(1, 'rgba(99, 102, 241, 0.2)');
          return gradient;
        },
        fill: true,
        tension: 0.4,
        pointRadius: 6,
        pointBackgroundColor: '#fff',
        pointBorderColor: 'rgb(99, 102, 241)',
        pointBorderWidth: 2,
      },
      {
        label: 'Actual Revenue',
        data: [65000, 80000, 72000, 90000, 85000, 95000],
        borderColor: 'rgba(59, 130, 246, 0.4)',
        borderDash: [5, 5],
        tension: 0.4,
        pointRadius: 0,
        fill: false,
      }
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        align: 'end' as const,
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 20,
          font: { weight: 'bold' as any, size: 11 }
        }
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        padding: 12,
        cornerRadius: 12,
        titleFont: { weight: 'bold' as any, size: 13 },
        bodyFont: { size: 12 },
        callbacks: {
          label: (context: any) => `${context.dataset.label}: $${context.parsed.y.toLocaleString()}`
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(0, 0, 0, 0.05)', drawBorder: false },
        ticks: { font: { weight: 'bold' as any, size: 10 }, color: '#94a3b8', callback: (v: any) => `$${v / 1000}K` }
      },
      x: {
        grid: { display: false, drawBorder: false },
        ticks: { font: { weight: 'bold' as any, size: 10 }, color: '#94a3b8' }
      }
    },
    interaction: {
      mode: 'nearest' as const,
      axis: 'x' as const,
      intersect: false
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setIsUploaded(true);
    }
  };

  const handleOptimize = () => {
    setIsOptimizing(true);
    setTimeout(() => {
      setIsOptimizing(false);
      setShowOptimizedMsg(true);
    }, 1500);
  };

  const handleExportSummary = () => {
    const ws = XLSX.utils.json_to_sheet(kpis.map(k => ({ Metric: k.metric, Current: k.current, Previous: k.previous, Change: k.change })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Summary");
    XLSX.writeFile(wb, "SalesFiesta_Summary.xlsx");
    toast({ title: "Export Successful", description: "Summary dataset has been downloaded." });
  };

  const handleScheduleReport = () => {
    toast({ title: "Report Scheduled", description: "Your report has been scheduled for weekly delivery." });
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text("Business Intelligence Report", 14, 22);
    autoTable(doc, {
      startY: 40,
      head: [['Metric', 'Current', 'Previous', 'Change']],
      body: kpis.map(k => [k.metric, k.current, k.previous, k.change]),
    });
    doc.save("SalesFiesta_Report.pdf");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50">
            <main className="flex-grow w-full px-4 md:px-6 lg:px-10 py-12">
        <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <Link href="/">
              <a className="inline-flex items-center gap-2 text-primary hover:text-primary/80 mb-6 font-semibold transition-colors">
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </a>
            </Link>
            <h1 className="text-4xl font-black tracking-tight text-slate-900">Reporting System</h1>
            <p className="text-lg text-slate-500 font-medium mt-1">Professional Business Intelligence Center</p>
          </div>
          <div className="flex gap-3">
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".csv"
              onChange={handleFileUpload}
            />
            <Button 
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              className="rounded-xl border-slate-200 shadow-sm font-bold gap-2 bg-white"
            >
              <Upload className="h-4 w-4" />
              Import CSV
            </Button>
            <Button 
              onClick={generatePDF}
              disabled={!isUploaded}
              className="rounded-xl shadow-lg shadow-indigo-500/20 font-bold gap-2 bg-indigo-600 hover:bg-indigo-700"
            >
              <FileText className="h-4 w-4" />
              Generate PDF
            </Button>
          </div>
        </div>

        {!isUploaded ? (
          <div className="py-24 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-[40px] bg-white shadow-inner">
            <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-300 mb-6 border border-slate-100">
              <Upload className="h-10 w-10" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">Awaiting Dataset</h2>
            <p className="text-slate-500 mb-8 text-center max-w-sm font-medium">
              Upload your sales performance CSV to generate deep-tier business intelligence reports.
            </p>
            <Button 
              onClick={() => fileInputRef.current?.click()}
              className="rounded-xl px-8 h-12 font-bold shadow-lg"
            >
              Start Upload
            </Button>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {kpis.map((item, i) => (
                <Card key={i} className="border-none shadow-xl shadow-slate-200/50 hover:shadow-2xl transition-all group bg-white overflow-hidden">
                  <div className="h-1.5 bg-indigo-500/5 group-hover:bg-indigo-500 transition-colors" />
                  <CardContent className="pt-8">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">{item.metric}</p>
                        <h3 className="text-3xl font-black text-slate-900 tracking-tighter">{item.current}</h3>
                      </div>
                      <div className={`flex flex-col items-end`}>
                        <span className="text-emerald-600 font-black text-xs bg-emerald-50 px-2 py-1 rounded-lg">
                          {item.change}
                        </span>
                        <span className="text-[9px] text-slate-400 mt-2 uppercase font-black tracking-tighter">vs Previous</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2">
                <Card className="border-none shadow-xl shadow-slate-200/50 bg-white rounded-[32px] overflow-hidden">
                  <CardHeader className="border-b border-slate-50 p-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
                      <div>
                        <CardTitle className="text-2xl font-black tracking-tight">Performance Analytics</CardTitle>
                        <CardDescription className="font-medium text-slate-500">Advanced area visualization with multi-dataset comparison</CardDescription>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-4">
                      <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200/50">
                        <button 
                          onClick={() => setShowForecast(false)}
                          className={`px-5 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${!showForecast ? 'bg-white shadow-md text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                          Actuals
                        </button>
                        <button 
                          onClick={() => setShowForecast(true)}
                          className={`px-5 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${showForecast ? 'bg-white shadow-md text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                          Forecast
                        </button>
                      </div>
                      <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200/50">
                        {['1m', '3m', '6m', '1y'].map((range) => (
                          <button 
                            key={range}
                            onClick={() => setTimeRange(range)}
                            className={`px-4 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${timeRange === range ? 'bg-white shadow-md text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                          >
                            {range}
                          </button>
                        ))}
                      </div>
                      <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200/50">
                        {['revenue', 'growth', 'conversion'].map((metric) => (
                          <button 
                            key={metric}
                            onClick={() => setSelectedMetric(metric)}
                            className={`px-4 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${selectedMetric === metric ? 'bg-white shadow-md text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                          >
                            {metric}
                          </button>
                        ))}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-10">
                    <div className="h-[400px] w-full">
                      <AnimatePresence mode="wait">
                        <motion.div 
                          key={showForecast ? 'forecast' : 'actuals'}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.4, ease: "easeOut" }}
                          className="h-full w-full"
                        >
                          <Line 
                            data={showForecast ? chartDataForecast : chartDataActuals} 
                            options={chartOptions} 
                          />
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-8">
                <Card className="border-none shadow-2xl shadow-slate-950/20 bg-slate-900 text-white rounded-[32px] overflow-hidden relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-2xl" />
                  <CardHeader className="p-8 pb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4 text-indigo-400" />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">Decision Engine</span>
                    </div>
                    <CardTitle className="text-2xl font-black text-white">Strategy Optimization</CardTitle>
                  </CardHeader>
                  <CardContent className="p-8 pt-0">
                    <div className="space-y-4 mb-8">
                      <div className="p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
                        <div className="flex items-center gap-2 text-emerald-400 mb-2">
                          <CheckCircle2 className="w-4 h-4" />
                          <span className="text-[10px] font-black uppercase tracking-widest">Optimized Signal</span>
                        </div>
                        <p className="text-sm font-medium text-slate-300 leading-relaxed">Mid-Market deal velocity is tracking 12% above quarterly benchmark.</p>
                      </div>
                      <div className="p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
                        <div className="flex items-center gap-2 text-amber-400 mb-2">
                          <AlertCircle className="w-4 h-4" />
                          <span className="text-[10px] font-black uppercase tracking-widest">Growth Vector</span>
                        </div>
                        <p className="text-sm font-medium text-slate-300 leading-relaxed">Scaling APAC social acquisition is recommended based on dropping CAC trends.</p>
                      </div>

                      <AnimatePresence>
                        {showOptimizedMsg && (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="p-4 bg-indigo-500/20 rounded-2xl border border-indigo-500/30"
                          >
                            <p className="text-xs text-indigo-200 font-bold flex items-center gap-2">
                              <Zap className="h-4 w-4" />
                              Quantum focus adjusted for pipeline velocity.
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <Button 
                      onClick={handleOptimize}
                      disabled={isOptimizing}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl h-14 font-black text-xs uppercase tracking-widest shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
                    >
                      {isOptimizing ? "Calibrating..." : "Optimize Strategies"}
                      {!isOptimizing && <ArrowRight className="ml-2 h-4 w-4" />}
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-xl shadow-slate-200/50 bg-white rounded-[32px] p-8">
                  <h4 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6">Quick Actions</h4>
                  <div className="space-y-3">
                    <Button onClick={handleExportSummary} variant="outline" className="w-full justify-between rounded-xl h-12 font-bold text-slate-600 border-slate-200">
                      Export Summary <Download className="h-4 w-4" />
                    </Button>
                    <Button onClick={handleScheduleReport} variant="outline" className="w-full justify-between rounded-xl h-12 font-bold text-slate-600 border-slate-200">
                      Schedule Report <Calendar className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

function Badge({ children, className = "" }: { children: React.ReactNode, className?: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black border uppercase tracking-widest ${className}`}>
      {children}
    </span>
  );
}
