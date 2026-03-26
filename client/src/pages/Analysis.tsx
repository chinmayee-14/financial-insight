import { Footer } from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowLeft, BarChart3, PieChart, LineChart, TrendingUp, Download, FileText, Share2, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  Title, 
  Tooltip, 
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from 'xlsx';
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Analysis() {
  const { toast } = useToast();
  const metrics = [
    { label: "Avg Deal Size", value: "$125K", trend: "+12%", color: "text-blue-500" },
    { label: "Sales Velocity", value: "28 days", trend: "-5%", color: "text-green-500" },
    { label: "Win Rate", value: "42%", trend: "+8%", color: "text-purple-500" },
    { label: "Revenue This Month", value: "$485K", trend: "+22%", color: "text-orange-500" }
  ];

  const topPerformers = [
    { name: "Raj Kumar", deals: 15, revenue: "$450K", percentage: 85 },
    { name: "Priya Sharma", deals: 12, revenue: "$380K", percentage: 72 },
    { name: "Vikram Patel", deals: 10, revenue: "$320K", percentage: 61 }
  ];

  const conversionMetrics = [
    { stage: "Prospect → Qualified", rate: "68%", count: "15 of 23" },
    { stage: "Qualified → Proposal", rate: "85%", count: "13 of 15" },
    { stage: "Proposal → Negotiation", rate: "72%", count: "9 of 13" },
    { stage: "Negotiation → Won", rate: "65%", count: "6 of 9" }
  ];

  const sourceAnalysis = [
    { source: "Direct", deals: 18, value: "$420K", percentage: 35 },
    { source: "Referral", deals: 14, value: "$330K", percentage: 28 },
    { source: "Marketing", deals: 11, value: "$260K", percentage: 22 },
    { source: "Partner", deals: 4, value: "$180K", percentage: 15 }
  ];

  const revenueData = {
    labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'],
    datasets: [
      {
        label: 'Revenue Growth',
        data: [45000, 52000, 48000, 61000, 55000, 68000, 72000],
        fill: true,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
      }
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        padding: 12,
        titleFont: { size: 14, weight: 'bold' as const },
        bodyFont: { size: 13 },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          callback: (value: any) => `$${value / 1000}K`,
        }
      },
      x: {
        grid: {
          display: false,
        }
      }
    }
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text("SalesFiesta - Revenue Analysis Report", 20, 20);
    
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 30);

    autoTable(doc, {
      startY: 40,
      head: [['Metric', 'Value', 'Trend']],
      body: metrics.map(m => [m.label, m.value, m.trend]),
    });

    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 10,
      head: [['Stage', 'Conversion Rate', 'Count']],
      body: conversionMetrics.map(m => [m.stage, m.rate, m.count]),
    });

    doc.save("SalesFiesta_Analysis_Report.pdf");
    toast({ title: "Export Successful", description: "PDF report has been downloaded." });
  };

  const handleExportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(metrics.map(m => ({ Metric: m.label, Value: m.value, Trend: m.trend })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Metrics");
    
    const ws2 = XLSX.utils.json_to_sheet(conversionMetrics);
    XLSX.utils.book_append_sheet(wb, ws2, "Conversion Funnel");

    XLSX.writeFile(wb, "SalesFiesta_Dataset.xlsx");
    toast({ title: "Export Successful", description: "Excel dataset has been downloaded." });
  };

  const handleShareReport = () => {
    const shareUrl = window.location.href;
    navigator.clipboard.writeText(shareUrl);
    toast({ title: "Link Copied", description: "Report link has been copied to clipboard." });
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
            <h1 className="text-4xl font-heading font-bold mb-2 tracking-tight">Analysis & Insights</h1>
            <p className="text-lg text-muted-foreground font-medium">Deep dive into your sales performance and trends</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={handleExportPDF} variant="outline" className="gap-2 bg-white shadow-sm border-slate-200">
              <FileText className="h-4 w-4 text-rose-500" />
              Export PDF
            </Button>
            <Button onClick={handleExportExcel} variant="outline" className="gap-2 bg-white shadow-sm border-slate-200">
              <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
              Export Excel
            </Button>
            <Button onClick={handleShareReport} className="gap-2 shadow-lg shadow-primary/20">
              <Share2 className="h-4 w-4" />
              Share Report
            </Button>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {metrics.map((metric, i) => (
            <Card key={i} className="border-none shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-slate-200/60 transition-all group overflow-hidden">
              <div className="h-1.5 bg-primary/10 group-hover:bg-primary transition-colors" />
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-500">{metric.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <p className="text-3xl font-black text-slate-900 tracking-tighter">{metric.value}</p>
                  <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${metric.trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                    {metric.trend}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          <Card className="lg:col-span-2 border-none shadow-xl shadow-slate-200/50 overflow-hidden bg-white">
            <CardHeader className="border-b border-slate-50 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-xl font-black tracking-tight">
                    <LineChart className="h-5 w-5 text-primary" />
                    Revenue Trend
                  </CardTitle>
                  <CardDescription className="font-medium text-slate-500">Weekly revenue performance over the current period</CardDescription>
                </div>
                <Badge className="bg-primary/10 text-primary border-none font-bold">Live Data</Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-10">
              <div className="h-80 w-full">
                <Line data={revenueData} options={chartOptions} />
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl shadow-slate-200/50 bg-white">
            <CardHeader className="border-b border-slate-50 pb-6">
              <CardTitle className="flex items-center gap-2 text-xl font-black tracking-tight">
                <PieChart className="h-5 w-5 text-primary" />
                Deal Source Distribution
              </CardTitle>
              <CardDescription className="font-medium text-slate-500">Breakdown of deals by acquisition channel</CardDescription>
            </CardHeader>
            <CardContent className="pt-8">
              <div className="space-y-6">
                {sourceAnalysis.map((source, i) => (
                  <div key={i} className="group">
                    <div className="flex justify-between mb-2 items-center">
                      <span className="font-bold text-slate-700 text-sm group-hover:text-primary transition-colors">{source.source}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-slate-400">{source.deals} deals</span>
                        <span className="text-sm font-black text-slate-900">{source.percentage}%</span>
                      </div>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${source.percentage}%` }}
                        transition={{ duration: 1, delay: i * 0.1 }}
                        className="h-full bg-primary shadow-[0_0_10px_rgba(59,130,246,0.2)]" 
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* Conversion Funnel */}
          <section>
            <h2 className="text-2xl font-black tracking-tight mb-6 flex items-center gap-3">
              <div className="w-2 h-8 bg-primary rounded-full" />
              Conversion Funnel Analysis
            </h2>
            <div className="space-y-4">
              {conversionMetrics.map((metric, i) => (
                <Card key={i} className="border-none shadow-md shadow-slate-200/40 hover:shadow-lg transition-all group bg-white border-l-4 border-l-primary">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-black text-slate-800 group-hover:text-primary transition-colors">{metric.stage}</h3>
                        <p className="text-sm text-slate-500 font-medium mt-1">{metric.count}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-black text-primary tracking-tighter">{metric.rate}</p>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Conversion Rate</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Top Performers */}
          <section>
            <h2 className="text-2xl font-black tracking-tight mb-6 flex items-center gap-3">
              <div className="w-2 h-8 bg-indigo-500 rounded-full" />
              Top Performers
            </h2>
            <Card className="border-none shadow-xl shadow-slate-200/50 bg-white">
              <CardContent className="pt-8">
                <div className="space-y-4">
                  {topPerformers.map((performer, i) => (
                    <div key={i} className="flex items-center justify-between p-5 bg-slate-50/50 rounded-2xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100 group">
                      <div className="flex items-center gap-5">
                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white font-black text-xl shadow-lg group-hover:scale-105 transition-transform">
                          {performer.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-black text-slate-900">{performer.name}</p>
                          <p className="text-xs font-bold text-slate-500 mt-1 uppercase tracking-wider">{performer.deals} deals closed</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-black text-primary tracking-tighter">{performer.revenue}</p>
                        <div className="w-28 h-2 bg-slate-200 rounded-full overflow-hidden mt-2">
                          <div className="h-full bg-primary" style={{ width: `${performer.percentage}%` }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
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
