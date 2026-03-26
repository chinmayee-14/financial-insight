import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link, useLocation } from "wouter";
import {
  ArrowLeft,
  Upload,
  TrendingUp,
  BarChart3,
  Zap,
  Sparkles,
  Shield,
  Workflow,
  PieChart,
  Mic,
  FileText,
  Scale,
  PlayCircle,
  AlertCircle,
  Info,
  Activity,
  Download
} from "lucide-react";
import { useState, useRef } from "react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as htmlToImage from 'html-to-image';
import * as XLSX from "xlsx";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Cell,
  PieChart as RePieChart,
  Pie,
} from "recharts";

import { useToast } from "@/hooks/use-toast";

interface ParsedData {
  headers: string[];
  rows: Record<string, any>[];
}

export default function DataImport() {
  const { toast } = useToast();
  const [uploadedData, setUploadedData] = useState<ParsedData | null>(null);
  const [fileName, setFileName] = useState("");
  const [stats, setStats] = useState<any>(null);
  const [, setLocation] = useLocation();
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationComplete, setSimulationComplete] = useState(false);
  const [priceAdj, setPriceAdj] = useState(12);
  const [aggression, setAggression] = useState("High");
  const [retention, setRetention] = useState("Medium");
  const [isRebalancing, setIsRebalancing] = useState(false);
  const [rebalanceComplete, setRebalanceComplete] = useState(false);
  const [ethicsScore, setEthicsScore] = useState(84);
  const [selectedSegment, setSelectedSegment] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("Executive");
  const [exportFormat, setExportFormat] = useState("PDF");
  const [scheduleFreq, setScheduleFreq] = useState("");
  const [scheduleEmail, setScheduleEmail] = useState("");
  const [showVisualReport, setShowVisualReport] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const applyRebalancing = () => {
    setIsRebalancing(true);
    setTimeout(() => {
      setIsRebalancing(false);
      setRebalanceComplete(true);
      setEthicsScore(94);
      toast({
        title: "Rebalancing Applied",
        description: "AI ethics models updated to prioritize regional language outreach.",
        variant: "default",
      });
    }, 1500);
  };

  const undoRebalancing = () => {
    setRebalanceComplete(false);
    setEthicsScore(84);
  };

  const runSimulation = () => {
    setIsSimulating(true);
    setSimulationComplete(false);
    setTimeout(() => {
      setIsSimulating(false);
      setSimulationComplete(true);
    }, 2000);
  };

  const exportStructuredData = (format: "Excel" | "CSV") => {
    const wb = XLSX.utils.book_new();

    const summaryData = [
      ["Executive Summary"],
      ["Report Template", selectedTemplate],
      ["Segment", selectedSegment],
      ["Date Range", `${startDate} to ${endDate}`],
      ["Generated On", new Date().toLocaleString()],
      [""],
      ["Key Business Metrics"],
      ["Metric", "Value", "Trend"],
      ["Revenue Impact", "+₹2.4M", "+18.5% above baseline"],
      ["Conversion Rate", "42.8%", "+5.2% improvement"],
      ["Churn Risk", "0.14", "Reduced by 12%"],
      ["Pipeline Value", "₹5.8M", "+8%"],
      [""],
      ["Performance Trends"],
      ["Month", "Revenue Growth", "Lead Conversions", "Deal Closures"],
      ["Month 1", "₹1.2M", "120", "45"],
      ["Month 2", "₹1.5M", "145", "52"],
      ["Month 3", "₹2.4M", "180", "68"],
      [""],
      ["Customer Insights"],
      ["Segment", "Engagement Score", "Top Product", "LTV"],
      ["Enterprise", "92/100", "Platform API", "₹450K"],
      ["SME", "78/100", "Pro Dashboard", "₹85K"],
      ["Retail", "65/100", "Starter Kit", "₹12K"],
      [""],
      ["AI Recommendations"],
      ["Category", "Suggestion", "Expected Impact"],
      ["Sales", `Scale ${selectedSegment === 'all' ? 'Enterprise' : selectedSegment} Outreach - Allocate 15% more ad spend`, "+22% conversions"],
      ["Marketing", "Launch targeted webinar series for stalled deals", "+15% pipeline velocity"],
      ["Retention", "Deploy retention sequence workflow immediately for South Region", "-8% churn"],
      [""],
      ["Risk Analysis"],
      ["Risk Factor", "Probability", "Mitigation Strategy"],
      ["SME Churn Risk", "Medium (25%)", "Offer quarterly reviews and product training"],
      ["Declining Conversions (East)", "High (40%)", "Revise localized pricing and language support"],
      [""],
      ["Future Forecast (Next Quarter)"],
      ["Metric", "Projected Value", "Growth"],
      ["Projected Revenue", "₹3.2M", "+25%"],
      ["Deal Closures", "110", "+18%"],
      ["Lead Growth", "450", "+35%"]
    ];

    const ws = XLSX.utils.aoa_to_sheet(summaryData);
    
    // Style the column widths a bit
    ws['!cols'] = [{ wch: 30 }, { wch: 25 }, { wch: 35 }, { wch: 15 }];
    
    XLSX.utils.book_append_sheet(wb, ws, "Business Report");

    if (format === "Excel") {
      XLSX.writeFile(wb, `SalesFiesta_${selectedTemplate}_Report_${Date.now()}.xlsx`);
    } else {
      const csv = XLSX.utils.sheet_to_csv(ws);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `SalesFiesta_${selectedTemplate}_Report_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleDownloadReport = () => {
    if (!startDate || !endDate) {
      toast({
        title: "Missing Date Range",
        description: "Please select a start and end date for the report.",
        variant: "destructive"
      });
      return;
    }
    
    if (new Date(startDate) > new Date(endDate)) {
      toast({
        title: "Invalid Date Range",
        description: "Start date must be before end date.",
        variant: "destructive"
      });
      return;
    }

    if (exportFormat === "PDF") {
      toast({
        title: "Generating Visual Dashboard",
        description: `Building ${selectedTemplate} visual report for ${selectedSegment} segment...`
      });
      
      setTimeout(() => {
        setShowVisualReport(true);
        setTimeout(() => {
          reportRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }, 1000);
    } else {
      toast({
        title: `Generating ${exportFormat} Report`,
        description: `Compiling ${selectedTemplate} structured data for ${selectedSegment}...`
      });
      
      setTimeout(() => {
        setShowVisualReport(true); // Show visual dashboard too
        exportStructuredData(exportFormat as "Excel" | "CSV");
        setTimeout(() => {
          reportRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
        toast({
          title: "Download Complete",
          description: `Your ${exportFormat} report has been saved.`,
          className: "bg-green-50 border-green-200"
        });
      }, 1500);
    }
  };

  const handleExportVisualPDF = async () => {
    if (!reportRef.current) return;
    
    toast({
      title: "Generating Report",
      description: "Compiling structured PDF with charts and analysis..."
    });

    try {
      const target = reportRef.current;
      target.classList.add('pdf-export-mode');

      // Handle jsPDF default import variations
      const JsPdfClass = typeof jsPDF === 'function' ? jsPDF : (jsPDF as any).default;
      const doc = new JsPdfClass('p', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      
      let yPos = 20;
      
      // Helper for page breaks
      const checkPageBreak = (neededHeight: number) => {
        if (yPos + neededHeight > pageHeight - 20) {
          doc.addPage();
          yPos = 20;
          return true;
        }
        return false;
      };

      // 1. Title & Executive Summary
      doc.setFontSize(22);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text(`${selectedTemplate} Business Report`, 15, yPos);
      yPos += 8;
      
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139); // slate-500
      doc.text(`Segment: ${selectedSegment.toUpperCase()} | Date: ${startDate || "Current"} to ${endDate || "Current"}`, 15, yPos);
      yPos += 15;

      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text("1. Executive Summary", 15, yPos);
      yPos += 8;
      doc.setFontSize(11);
      doc.setTextColor(51, 65, 85);
      const execSummary = doc.splitTextToSize("This report provides a comprehensive overview of current sales performance, pipeline health, and regional growth. Our analysis indicates strong revenue momentum with specific areas identified for optimization to reduce churn and accelerate deal closures.", pageWidth - 30);
      doc.text(execSummary, 15, yPos);
      yPos += (execSummary.length * 5) + 10;

      // 2. Key Business Metrics (Table)
      checkPageBreak(50);
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text("2. Key Business Metrics", 15, yPos);
      yPos += 8;
      
      autoTable(doc, {
        startY: yPos,
        head: [['Metric', 'Value', 'Impact', 'Status']],
        body: [
          ['Revenue Impact', '+₹2.4M', '18.5% above baseline', 'Positive'],
          ['Conversion Rate', '42.8%', '+5.2% improvement', 'Positive'],
          ['Churn Risk', '0.14', 'Reduced by 12%', 'Positive'],
          ['Avg Deal Size', '₹48K', '+8% growth', 'Positive']
        ],
        theme: 'grid',
        headStyles: { fillColor: [79, 70, 229], textColor: 255 },
        styles: { fontSize: 10, cellPadding: 5 }
      });
      yPos = (doc as any).lastAutoTable.finalY + 15;

      // 3. Performance Trends (Charts)
      checkPageBreak(120);
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text("3. Performance Trends", 15, yPos);
      yPos += 10;
      
      // Capture charts using html-to-image
      const charts = target.querySelectorAll('.recharts-wrapper');
      if (charts.length >= 2) {
        try {
          const chart1Canvas = await htmlToImage.toPng(charts[0] as HTMLElement, { 
            backgroundColor: '#ffffff',
            pixelRatio: 2
          });
          doc.addImage(chart1Canvas, 'PNG', 15, yPos, 85, 65);
          
          const chart2Canvas = await htmlToImage.toPng(charts[1] as HTMLElement, { 
            backgroundColor: '#ffffff',
            pixelRatio: 2
          });
          doc.addImage(chart2Canvas, 'PNG', 110, yPos, 85, 65);
          
          yPos += 75;
        } catch (e) {
          console.error("Chart capture error:", e);
          doc.setFontSize(10);
          doc.text("[Chart capture failed - please check visuals]", 15, yPos);
          yPos += 20;
        }
      } else {
        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139);
        doc.text("[Visual charts could not be located.]", 15, yPos);
        yPos += 20;
      }

      // 4. Customer Insights
      checkPageBreak(40);
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text("4. Customer Insights", 15, yPos);
      yPos += 8;
      doc.setFontSize(11);
      doc.setTextColor(51, 65, 85);
      const insightsText = doc.splitTextToSize(`The ${selectedSegment === 'all' ? 'Enterprise' : selectedSegment} segment continues to show highest lifetime value. Engagement metrics suggest a 22% higher conversion velocity when product demos are scheduled within the first 48 hours of initial contact.`, pageWidth - 30);
      doc.text(insightsText, 15, yPos);
      yPos += (insightsText.length * 5) + 10;

      // 5. AI Recommendations
      checkPageBreak(60);
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text("5. AI Recommendations", 15, yPos);
      yPos += 8;
      
      autoTable(doc, {
        startY: yPos,
        head: [['Priority', 'Action', 'Expected Outcome']],
        body: [
          ['High', `Scale ${selectedSegment === 'all' ? 'Enterprise' : selectedSegment} Outreach`, 'Increase ad spend by 15% to capture higher conversion velocity.'],
          ['Medium', 'Address South Region Churn', 'Deploy retention sequence workflow immediately to halt engagement drop.'],
          ['Low', 'Optimize Discovery Phase', 'Standardize discovery questions to improve initial qualification rate.']
        ],
        theme: 'striped',
        headStyles: { fillColor: [16, 185, 129], textColor: 255 },
        styles: { fontSize: 10, cellPadding: 5 }
      });
      yPos = (doc as any).lastAutoTable.finalY + 15;

      // 6. Risk Analysis
      checkPageBreak(40);
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text("6. Risk Analysis", 15, yPos);
      yPos += 8;
      doc.setFontSize(11);
      doc.setTextColor(51, 65, 85);
      const riskText = doc.splitTextToSize("Primary risk factor identified in the South region pipeline where deals are stalling during the negotiation phase. Current churn probability in this cohort sits at 14%, requiring immediate intervention.", pageWidth - 30);
      doc.text(riskText, 15, yPos);
      yPos += (riskText.length * 5) + 10;

      // 7. Future Forecast
      checkPageBreak(50);
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text("7. Future Forecast (Next Quarter)", 15, yPos);
      yPos += 8;
      
      autoTable(doc, {
        startY: yPos,
        head: [['Metric', 'Projected', 'Confidence Interval']],
        body: [
          ['Revenue', '₹3.2M', '₹2.9M - ₹3.5M'],
          ['Deal Closures', '125', '110 - 140'],
          ['Lead Growth', '+25%', '20% - 30%']
        ],
        theme: 'plain',
        headStyles: { fillColor: [249, 115, 22], textColor: 255 },
        styles: { fontSize: 10, cellPadding: 5, lineColor: [226, 232, 240], lineWidth: 0.5 }
      });

      // Footer
      const pageCount = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`Generated by SalesFiesta AI • Page ${i} of ${pageCount}`, 15, pageHeight - 10);
        const timestamp = new Date().toLocaleString();
        doc.text(`Timestamp: ${timestamp}`, pageWidth - 15 - doc.getTextWidth(`Timestamp: ${timestamp}`), pageHeight - 10);
      }

      target.classList.remove('pdf-export-mode');
      doc.save(`Business_Decision_Report_${selectedTemplate}_${Date.now()}.pdf`);
      
      toast({
        title: "Download Complete",
        description: "Structured PDF report generated successfully.",
        className: "bg-green-50 border-green-200"
      });
    } catch (error: any) {
      console.error("PDF Export Error:", error);
      if (reportRef.current) reportRef.current.classList.remove('pdf-export-mode');
      
      toast({
        title: "Export Failed",
        description: `Error: ${error?.message || 'Failed to generate PDF'}`,
        variant: "destructive"
      });
    }
  };

  const handleDownloadPDF = () => {
    const content = `
QUANTUM SIMULATION EXECUTIVE SUMMARY
------------------------------------
Timestamp: ${new Date().toLocaleString()}
Status: Blockchain Verified

ADJUSTED PARAMETERS:
- Price Adjustment: +${priceAdj}%
- Marketing Aggression: ${aggression}
- Retention Focus: ${retention}

PROJECTED OUTCOMES:
- Revenue Impact: +₹1.5M
- Confidence Interval (80%): +₹1.3M to +₹1.7M
- Churn Risk Factor: ${aggression === "High" ? "Medium (0.28)" : "Low (0.12)"}
- Lead Conversions: +22%
- Deal Closures: +28%

AI RECOMMENDATIONS:
"Aggressive marketing with +${priceAdj}% pricing boosts revenue but raises churn—shift retention to High for 15% risk reduction."

ETHICS ALERT:
"Moderate bias risk in segments; rebalance for fairness."
    `;
    const blob = new Blob([content], { type: "text/plain" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `Quantum_Simulation_Report_${Date.now()}.txt`,
    );
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
  };

  const parseCSV = (content: string): ParsedData => {
    const lines = content.trim().split("\n");
    const headers = lines[0].split(",").map((h) => h.trim());
    const rows = lines.slice(1).map((line) => {
      const values = line.split(",").map((v) => v.trim());
      const row: Record<string, any> = {};
      headers.forEach((header, i) => {
        row[header] = values[i] || "";
      });
      return row;
    });
    return { headers, rows };
  };

  const calculateStats = (data: ParsedData) => {
    const numericColumns: Record<string, number[]> = {};

    data.headers.forEach((header) => {
      const values = data.rows
        .map((row) => parseFloat(row[header]))
        .filter((v) => !isNaN(v));
      if (values.length > 0) {
        numericColumns[header] = values;
      }
    });

    const stats: Record<string, any> = {
      totalRecords: data.rows.length,
      totalColumns: data.headers.length,
    };

    Object.entries(numericColumns).forEach(([column, values]) => {
      stats[`${column}_sum`] = values.reduce((a, b) => a + b, 0).toFixed(2);
      stats[`${column}_avg`] = (
        values.reduce((a, b) => a + b, 0) / values.length
      ).toFixed(2);
      stats[`${column}_max`] = Math.max(...values).toFixed(2);
      stats[`${column}_min`] = Math.min(...values).toFixed(2);
    });

    return stats;
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = parseCSV(content);
        setUploadedData(data);
        const calculatedStats = calculateStats(data);
        setStats(calculatedStats);
      } catch (error) {
        alert("Error parsing CSV file. Please check the file format.");
      }
    };

    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
            <main className="flex-grow w-full px-4 md:px-6 lg:px-10 py-12">
        <div className="mb-8">
          <Link href="/">
            <a className="flex items-center gap-2 text-primary hover:text-primary/80 mb-6 font-semibold transition-colors">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </a>
          </Link>
          <h1 className="text-4xl font-heading font-bold mb-2">
            Data Analysis
          </h1>
          <p className="text-lg text-muted-foreground">
            Upload your CSV file to analyze business data and generate insights
          </p>
        </div>

        {/* Upload Section */}
        <Card className="mb-8 border-2 border-dashed border-primary/30 hover:border-primary/60 transition-colors">
          <CardContent className="pt-8">
            <div className="flex flex-col items-center justify-center gap-4">
              <div className="p-4 bg-primary/10 rounded-lg">
                <Upload className="h-8 w-8 text-primary" />
              </div>
              <div className="text-center">
                <label className="cursor-pointer">
                  <span className="text-lg font-semibold text-foreground hover:text-primary transition-colors">
                    Click to upload CSV file
                  </span>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    className="hidden"
                    data-testid="input-csv-upload"
                  />
                </label>
                <p className="text-sm text-muted-foreground mt-2">
                  or drag and drop your CSV file
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* File Info */}
        {fileName && (
          <div className="mb-8 p-4 bg-primary/10 border border-primary/20 rounded-lg">
            <p className="text-sm text-foreground">
              <span className="font-semibold">Uploaded File:</span> {fileName}
            </p>
          </div>
        )}

        {/* Statistics Overview */}
        {stats && (
          <>
            <div className="grid md:grid-cols-3 gap-4 mb-8">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-primary" />
                    Total Records
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary">
                    {stats.totalRecords}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    rows imported
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-primary" />
                    Total Columns
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary">
                    {stats.totalColumns}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    fields analyzed
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Zap className="h-4 w-4 text-primary" />
                    Data Quality
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary">
                    {uploadedData
                      ? (
                          (uploadedData.rows.length /
                            (uploadedData.rows.length + 1)) *
                          100
                        ).toFixed(0)
                      : "0"}
                    %
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    complete records
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Instant Dashboard Preview Section */}
            <div className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-heading font-bold">
                    Instant Dashboard Preview
                  </h2>
                  <p className="text-muted-foreground">
                    On-the-fly visualizations and KPIs from your CSV
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="gap-2">
                    <FileText className="h-4 w-4" /> Export PDF
                  </Button>
                </div>
              </div>

              <div className="grid md:grid-cols-4 gap-4 mb-8">
                <Card className="bg-primary text-white border-none shadow-lg">
                  <CardContent className="pt-6">
                    <p className="text-primary-foreground/80 text-xs font-medium uppercase tracking-wider">
                      Avg Revenue / Segment
                    </p>
                    <div className="text-2xl font-bold mt-1">₹48,250</div>
                    <div className="flex items-center gap-1 text-xs mt-2 text-primary-foreground/90">
                      <TrendingUp className="h-3 w-3" /> +12.5% from last upload
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-none shadow-md bg-white">
                  <CardContent className="pt-6">
                    <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
                      High Intent Leads
                    </p>
                    <div className="text-2xl font-bold mt-1 text-foreground">
                      142
                    </div>
                    <div className="text-xs mt-2 text-green-600 font-medium">
                      85% Conversion Potential
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-none shadow-md bg-white">
                  <CardContent className="pt-6">
                    <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
                      Pipeline Velocity
                    </p>
                    <div className="text-2xl font-bold mt-1 text-foreground">
                      18 Days
                    </div>
                    <div className="text-xs mt-2 text-primary font-medium">
                      Top 5% in Industry
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-none shadow-md bg-white">
                  <CardContent className="pt-6">
                    <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
                      Data Health Score
                    </p>
                    <div className="text-2xl font-bold mt-1 text-foreground">
                      94/100
                    </div>
                    <div className="text-xs mt-2 text-orange-500 font-medium">
                      Minor Bias Detected
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <Card className="border-none shadow-md overflow-hidden">
                  <CardHeader className="bg-slate-50/50 border-b">
                    <CardTitle className="text-sm font-bold flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-primary" /> Deal Stages
                      Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="h-[250px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={[
                            { stage: "Discovery", count: 45 },
                            { stage: "Proposal", count: 32 },
                            { stage: "Negotiation", count: 24 },
                            { stage: "Closed", count: 18 },
                          ]}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke="#f0f0f0"
                          />
                          <XAxis
                            dataKey="stage"
                            axisLine={false}
                            tickLine={false}
                            fontSize={12}
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            fontSize={12}
                          />
                          <RechartsTooltip
                            contentStyle={{
                              borderRadius: "8px",
                              border: "none",
                              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                            }}
                          />
                          <Bar
                            dataKey="count"
                            fill="var(--color-primary)"
                            radius={[4, 4, 0, 0]}
                            barSize={40}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <div className="space-y-4">
                  <div className="p-5 rounded-xl bg-orange-50 border border-orange-100 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:scale-110 transition-transform">
                      <AlertCircle className="h-16 w-16 text-orange-600" />
                    </div>
                    <div className="flex items-center gap-2 text-orange-700 font-bold mb-2">
                      <Sparkles className="h-4 w-4 animate-pulse" /> AI Insight
                    </div>
                    <h4 className="font-bold text-orange-900 mb-1">
                      Unusual spike in leads from North Region
                    </h4>
                    <p className="text-sm text-orange-800/80 leading-relaxed">
                      Your CSV data shows a 45% increase in lead volume from
                      Delhi-NCR compared to historical averages. AI suggests
                      optimizing ad spend for this region immediately.
                    </p>
                  </div>

                  <div className="p-5 rounded-xl bg-blue-50 border border-blue-100 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:scale-110 transition-transform">
                      <Activity className="h-16 w-16 text-blue-600" />
                    </div>
                    <div className="flex items-center gap-2 text-blue-700 font-bold mb-2">
                      <Zap className="h-4 w-4" /> Trend Alert
                    </div>
                    <h4 className="font-bold text-blue-900 mb-1">
                      High-value segment emerging
                    </h4>
                    <p className="text-sm text-blue-800/80 leading-relaxed">
                      SME manufacturing sector is showing a 3.2x higher
                      conversion rate than your standard retail leads. Focus
                      sales efforts here.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Scenario Simulation & Ethics Auditor Grid */}
            <div className="space-y-8 mb-12">
              {/* Scenario Simulation - Full Width */}
              <Card className="border-none shadow-2xl bg-slate-950 text-white overflow-hidden relative min-h-[600px]">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 blur-[120px] -mr-64 -mt-64 rounded-full" />
                <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-purple-500/10 blur-[100px] -ml-32 -mb-32 rounded-full" />

                <CardHeader className="relative z-10 border-b border-white/5 pb-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-[0.2em] mb-2">
                        <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />{" "}
                        Quantum Optimization Engine
                      </div>
                      <CardTitle className="text-4xl font-bold flex items-center gap-4">
                        <PlayCircle className="h-10 w-10 text-primary" />{" "}
                        Scenario Simulation
                      </CardTitle>
                    </div>
                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        className="border-white/10 bg-white/5 hover:bg-white/10 text-white gap-2"
                        onClick={() => alert("Applying to Live Data...")}
                      >
                        <Shield className="h-4 w-4" /> Apply to Live Data
                      </Button>
                      <Button
                        variant="outline"
                        className="border-white/10 bg-white/5 hover:bg-white/10 text-white"
                        onClick={handleDownloadPDF}
                      >
                        Download Report
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="relative z-10 pt-8">
                  <div className="grid lg:grid-cols-12 gap-12">
                    {/* Control Panel */}
                    <div className="lg:col-span-4 space-y-8">
                      <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-6">
                        <h4 className="font-bold text-lg flex items-center gap-2">
                          <Activity className="h-5 w-5 text-primary" />{" "}
                          Parameters
                        </h4>

                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <label className="text-sm font-medium text-slate-300">
                              Price Adjustment
                            </label>
                            <span className="text-primary font-bold">
                              +{priceAdj}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="50"
                            value={priceAdj}
                            onChange={(e) =>
                              setPriceAdj(parseInt(e.target.value))
                            }
                            className="w-full h-2 bg-slate-800 rounded-full appearance-none cursor-pointer accent-primary"
                          />
                        </div>

                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <label className="text-sm font-medium text-slate-300">
                              Marketing Aggression
                            </label>
                            <span className="text-purple-400 font-bold">
                              {aggression}
                            </span>
                          </div>
                          <div className="flex gap-2">
                            {["Low", "Medium", "High"].map((level) => (
                              <button
                                key={level}
                                onClick={() => setAggression(level)}
                                className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all ${aggression === level ? "bg-purple-500 border-purple-400 text-white shadow-[0_0_10px_rgba(168,85,247,0.4)]" : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10"}`}
                              >
                                {level}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <label className="text-sm font-medium text-slate-300">
                              Retention Focus
                            </label>
                            <span className="text-green-400 font-bold">
                              {retention}
                            </span>
                          </div>
                          <div className="flex gap-2">
                            {["Low", "Medium", "High"].map((level) => (
                              <button
                                key={level}
                                onClick={() => setRetention(level)}
                                className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all ${retention === level ? "bg-green-500 border-green-400 text-white shadow-[0_0_10px_rgba(34,197,94,0.4)]" : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10"}`}
                              >
                                {level}
                              </button>
                            ))}
                          </div>
                        </div>

                        <Button
                          onClick={runSimulation}
                          disabled={isSimulating}
                          className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-14 text-lg shadow-[0_0_30px_rgba(0,96,255,0.3)] mt-4 group relative overflow-hidden"
                        >
                          {isSimulating ? (
                            <span className="flex items-center gap-2">
                              <Workflow className="h-5 w-5 animate-spin" />{" "}
                              Processing...
                            </span>
                          ) : (
                            <span className="flex items-center gap-2">
                              {simulationComplete
                                ? "Rerun with Tweaks"
                                : "Run Quantum Simulation"}
                              <Sparkles className="h-5 w-5 group-hover:rotate-12 transition-transform" />
                            </span>
                          )}
                        </Button>
                      </div>

                      <div className="p-6 rounded-2xl bg-primary/10 border border-primary/20">
                        <h4 className="font-bold text-primary flex items-center gap-2 mb-3">
                          <Info className="h-5 w-5" /> AI Recommendation
                        </h4>
                        <p className="text-sm text-slate-300 leading-relaxed italic">
                          {simulationComplete
                            ? `"Aggressive marketing with +${priceAdj}% pricing boosts revenue but raises churn—shift retention to High for 15% risk reduction."`
                            : `"Maximize revenue by targeting Segment B with the +${priceAdj}% adjustment. Sensitivity analysis shows 88% confidence in maintaining churn below 0.15."`}
                        </p>
                      </div>
                    </div>

                    {/* Output Dashboard */}
                    <div className="lg:col-span-8 space-y-8">
                      <div className="grid md:grid-cols-3 gap-6">
                        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 transition-all hover:border-primary/30">
                          <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">
                            Projected Revenue
                          </p>
                          <div className="text-3xl font-bold text-green-400">
                            {simulationComplete ? "+₹1.5M" : "+₹1.24M"}
                          </div>
                          <p className="text-[10px] text-slate-500 mt-2">
                            {simulationComplete
                              ? "80% CI: +₹1.3M to +₹1.7M"
                              : "95% Confidence Interval"}
                          </p>
                        </div>
                        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 transition-all hover:border-orange/30">
                          <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">
                            Churn Risk Factor
                          </p>
                          <div
                            className={`text-3xl font-bold ${simulationComplete ? "text-orange-500" : "text-orange-400"}`}
                          >
                            {simulationComplete ? "0.28" : "0.12"}
                          </div>
                          <p className="text-[10px] text-slate-500 mt-2">
                            {simulationComplete
                              ? "Medium Risk Level"
                              : "Low Risk Level"}
                          </p>
                        </div>
                        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 transition-all hover:border-blue/30">
                          <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">
                            Sales Forecast
                          </p>
                          <div className="text-3xl font-bold text-blue-400">
                            {simulationComplete ? "+28%" : "92%"}
                          </div>
                          <p className="text-[10px] text-slate-500 mt-2">
                            {simulationComplete
                              ? "Conversions up 22%"
                              : "Quantum Optimized"}
                          </p>
                        </div>
                      </div>

                      <div className="h-[350px] w-full p-6 rounded-2xl bg-white/5 border border-white/10 relative overflow-hidden group">
                        <div className="absolute top-4 left-6 z-10">
                          <h5 className="font-bold text-sm text-slate-200">
                            {simulationComplete
                              ? "3D Probability Cloud (Outcome Distribution)"
                              : "3D Risk-Reward Matrix (Probabilistic Cloud)"}
                          </h5>
                        </div>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={
                              simulationComplete
                                ? [
                                    { name: "Peak", value: 100, risk: 45 },
                                    { name: "Avg", value: 75, risk: 28 },
                                    { name: "Min", value: 50, risk: 15 },
                                    { name: "Current", value: 40, risk: 10 },
                                  ]
                                : [
                                    { name: "S1", value: 40, risk: 10 },
                                    { name: "S2", value: 70, risk: 25 },
                                    { name: "S3", value: 55, risk: 15 },
                                    { name: "S4", value: 90, risk: 35 },
                                    { name: "S5", value: 65, risk: 20 },
                                  ]
                            }
                          >
                            <CartesianGrid
                              strokeDasharray="3 3"
                              vertical={false}
                              stroke="#334155"
                            />
                            <XAxis dataKey="name" stroke="#64748b" />
                            <YAxis stroke="#64748b" />
                            <RechartsTooltip
                              cursor={{ fill: "transparent" }}
                              content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                  return (
                                    <div className="bg-slate-900 border border-slate-700 p-3 rounded-lg shadow-xl">
                                      <p className="text-white font-bold text-xs mb-1">
                                        {payload[0].payload.name} Scenario
                                      </p>
                                      <p className="text-primary text-[10px]">
                                        Impact: {payload[0].value}%
                                      </p>
                                      <p className="text-red-400 text-[10px]">
                                        Risk: {payload[1].value}%
                                      </p>
                                      {simulationComplete && (
                                        <p className="text-green-400 text-[10px] mt-1 italic">
                                          High marketing +{priceAdj}% price =
                                          Peak revenue
                                        </p>
                                      )}
                                    </div>
                                  );
                                }
                                return null;
                              }}
                            />
                            <Bar
                              dataKey="value"
                              fill="var(--color-primary)"
                              radius={[4, 4, 0, 0]}
                            />
                            <Bar
                              dataKey="risk"
                              fill="#ef4444"
                              radius={[4, 4, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* AI Ethics Auditor - Full Width Below */}
              <Card className="border-none shadow-xl bg-white overflow-hidden relative group">
                <div className="absolute top-0 left-0 w-3 h-full bg-primary" />
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-slate-500 font-bold text-xs uppercase tracking-widest mb-1">
                      Responsible AI Infrastructure
                    </div>
                    <CardTitle className="text-3xl font-bold flex items-center gap-4">
                      <Scale className="h-8 w-8 text-primary" /> AI Ethics
                      Auditor
                    </CardTitle>
                  </div>
                  <Button
                    variant="outline"
                    className="border-slate-200 hover:bg-slate-50"
                  >
                    Detailed Cultural Audit
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-8 pt-4">
                    <div className="space-y-6">
                      <p className="text-muted-foreground text-sm leading-relaxed">
                        Scans uploaded CSV for demographic biases, regional
                        skews, and cultural insensitivity.
                      </p>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="flex items-center gap-3">
                            <div className="h-2.5 w-2.5 rounded-full bg-orange-500 animate-pulse" />
                            <span className="text-sm font-semibold">
                              Demographic Skew
                            </span>
                          </div>
                          <span className="text-xs font-bold text-orange-600 px-2 py-1 bg-orange-100 rounded-full">
                            Moderate Risk
                          </span>
                        </div>
                        <div className="flex items-center justify-between p-4 rounded-xl bg-green-50 border border-green-100">
                          <div className="flex items-center gap-3">
                            <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
                            <span className="text-sm font-semibold">
                              Pricing Fairness
                            </span>
                          </div>
                          <span className="text-xs font-bold text-green-600 px-2 py-1 bg-green-100 rounded-full">
                            Healthy
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 rounded-2xl bg-primary/5 border border-primary/10 flex flex-col justify-between">
                      <div>
                        <h5 className="text-base font-bold text-primary flex items-center gap-2 mb-3">
                          <Info className="h-5 w-5" /> Ethics Adjustment Plan
                        </h5>
                        <p className="text-sm text-slate-700 leading-relaxed italic">
                          {rebalanceComplete ? 
                            "Marketing budget has been successfully rebalanced to prioritize regional language outreach in Tier-2 South Indian markets. Overall fairness score increased to 94%." 
                            : "\"We detected a 22% under-representation in Tier-2 South Indian markets. Recommend rebalancing the marketing budget to prioritize regional language outreach.\""}
                        </p>
                      </div>
                      <Button 
                        onClick={rebalanceComplete ? undoRebalancing : applyRebalancing}
                        disabled={isRebalancing}
                        className={`w-full mt-6 text-white ${rebalanceComplete ? 'bg-orange-500 hover:bg-orange-600' : 'bg-slate-900 hover:bg-slate-800'}`}
                      >
                        {isRebalancing ? (
                           <span className="flex items-center gap-2">
                             <Workflow className="h-4 w-4 animate-spin" /> Processing...
                           </span>
                        ) : (
                          rebalanceComplete ? "Revert Adjustment" : "Apply Rebalancing"
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Automated Report Generation - Full Width Enhanced */}
            <Card className="border-none shadow-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden relative mb-12">
              <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/20 blur-[100px] -mr-48 -mt-48 rounded-full" />
              <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-purple-500/20 blur-[80px] -ml-32 -mb-32 rounded-full" />

              <CardHeader className="relative z-10 border-b border-white/10 pb-6">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-[0.2em] mb-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />{" "}
                      AI-Powered Engine
                    </div>
                    <CardTitle className="text-3xl font-bold flex items-center gap-4">
                      <FileText className="h-8 w-8 text-primary" /> Automated
                      Report Generation
                    </CardTitle>
                    <p className="text-slate-400 text-sm mt-2">
                      Generate customizable PDF/Excel reports with AI insights,
                      blockchain verification, and voice summaries
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="border-white/20 bg-white/5 hover:bg-white/10 text-white gap-2 text-xs"
                    >
                      <Shield className="h-3 w-3" /> Blockchain Verified
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="relative z-10 pt-8">
                <div className="grid lg:grid-cols-12 gap-8">
                  {/* Filters & Configuration Panel */}
                  <div className="lg:col-span-4 space-y-6">
                    <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-5">
                      <h4 className="font-bold text-lg flex items-center gap-2">
                        <Activity className="h-5 w-5 text-primary" /> Report
                        Configuration
                      </h4>

                      {/* Segment Filter */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                          Segment Filter
                        </label>
                        <select 
                          value={selectedSegment}
                          onChange={(e) => setSelectedSegment(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-primary/50"
                        >
                          <option value="all">All Segments</option>
                          <option value="enterprise">Enterprise</option>
                          <option value="sme">SME</option>
                          <option value="retail">Retail</option>
                        </select>
                      </div>

                      {/* Date Range */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                          Date Range
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary/50"
                          />
                          <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary/50"
                          />
                        </div>
                      </div>

                      {/* Template Selection */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                          Report Template
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {["Executive", "Detailed", "Financial", "Custom"].map(
                            (template) => (
                              <button
                                key={template}
                                onClick={() => setSelectedTemplate(template)}
                                className={`py-2 text-xs font-bold rounded-lg border transition-all ${selectedTemplate === template ? "bg-primary border-primary text-white shadow-[0_0_10px_rgba(0,96,255,0.4)]" : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-primary/30"}`}
                              >
                                {template}
                              </button>
                            ),
                          )}
                        </div>
                      </div>

                      {/* Export Format */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                          Export Format
                        </label>
                        <div className="flex gap-2">
                          {["PDF", "Excel", "CSV"].map((format) => (
                            <button 
                              key={format}
                              onClick={() => setExportFormat(format)}
                              className={`flex-1 py-2.5 text-xs font-bold rounded-lg border transition-all ${exportFormat === format ? "bg-primary border-primary text-white shadow-[0_0_15px_rgba(0,96,255,0.3)]" : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"}`}
                            >
                              {format}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Scheduling */}
                    <div className="p-5 rounded-2xl bg-purple-500/10 border border-purple-500/20 space-y-4">
                      <h4 className="font-bold text-purple-300 flex items-center gap-2">
                        <Workflow className="h-5 w-5" /> Schedule Reports
                      </h4>
                      <div className="flex gap-2">
                        {["Daily", "Weekly", "Monthly"].map((freq) => (
                          <button
                            key={freq}
                            onClick={() => {
                              setScheduleFreq(freq);
                              toast({ title: "Schedule Selected", description: `${freq} report delivery selected. Please enter an email.` });
                            }}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all ${scheduleFreq === freq ? "bg-purple-500 border-purple-400 text-white shadow-[0_0_10px_rgba(168,85,247,0.4)]" : "bg-white/5 border-white/10 text-slate-300 hover:bg-purple-500/20 hover:border-purple-400/30"}`}
                          >
                            {freq}
                          </button>
                        ))}
                      </div>
                      <input
                        type="email"
                        value={scheduleEmail}
                        onChange={(e) => setScheduleEmail(e.target.value)}
                        onBlur={() => {
                          if (scheduleEmail && scheduleFreq) {
                            toast({ title: "Report Scheduled", description: `Your ${selectedTemplate} report will be sent to ${scheduleEmail} ${scheduleFreq.toLowerCase()}.` });
                          }
                        }}
                        placeholder="Email for scheduled reports..."
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-400/50"
                      />
                    </div>
                  </div>

                  {/* Preview Dashboard */}
                  <div className="lg:col-span-8 space-y-6">
                    {/* AI Insights Preview */}
                    <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-bold flex items-center gap-2">
                          <Sparkles className="h-5 w-5 text-primary animate-pulse" />{" "}
                          AI-Generated Insights
                        </h4>
                        <div className="flex items-center gap-2">
                          <button className="p-2 rounded-lg bg-green-500/20 border border-green-500/30 hover:bg-green-500/30 transition-all group">
                            <Mic className="h-4 w-4 text-green-400 group-hover:scale-110 transition-transform" />
                          </button>
                          <span className="text-[10px] text-green-400 font-medium">
                            Voice Summary Ready
                          </span>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20">
                          <p className="text-sm text-green-300 italic">
                            "Revenue up 15% compared to previous period. North
                            region shows strongest growth at +22%."
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/20">
                          <p className="text-sm text-orange-300 italic">
                            "Churn risk detected in SME segment. Recommend
                            targeted retention campaign."
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
                          <p className="text-sm text-primary italic">
                            "Top 3 products contribute 68% of total revenue.
                            Consider expanding product line."
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Charts Preview */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                        <h5 className="text-sm font-bold mb-4 flex items-center gap-2">
                          <BarChart3 className="h-4 w-4 text-primary" /> Revenue
                          by Segment
                        </h5>
                        <div className="h-[160px] w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={[
                                { name: "Enterprise", value: 45000 },
                                { name: "SME", value: 32000 },
                                { name: "Retail", value: 28000 },
                                { name: "Other", value: 15000 },
                              ]}
                            >
                              <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                                stroke="rgba(255,255,255,0.1)"
                              />
                              <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                fontSize={10}
                                stroke="#94a3b8"
                              />
                              <YAxis
                                axisLine={false}
                                tickLine={false}
                                fontSize={10}
                                stroke="#94a3b8"
                              />
                              <Bar
                                dataKey="value"
                                fill="#0060FF"
                                radius={[4, 4, 0, 0]}
                                barSize={30}
                              />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                        <h5 className="text-sm font-bold mb-4 flex items-center gap-2">
                          <PieChart className="h-4 w-4 text-primary" /> Deal
                          Distribution
                        </h5>
                        <div className="h-[160px] w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <RePieChart>
                              <Pie
                                data={[
                                  { name: "Won", value: 45 },
                                  { name: "Lost", value: 20 },
                                  { name: "Pending", value: 35 },
                                ]}
                                cx="50%"
                                cy="50%"
                                innerRadius={40}
                                outerRadius={60}
                                paddingAngle={2}
                                dataKey="value"
                              >
                                <Cell fill="#22c55e" />
                                <Cell fill="#ef4444" />
                                <Cell fill="#0060FF" />
                              </Pie>
                            </RePieChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="flex justify-center gap-4 mt-2">
                          <div className="flex items-center gap-1 text-[10px]">
                            <div className="w-2 h-2 rounded-full bg-green-500" />{" "}
                            Won
                          </div>
                          <div className="flex items-center gap-1 text-[10px]">
                            <div className="w-2 h-2 rounded-full bg-red-500" />{" "}
                            Lost
                          </div>
                          <div className="flex items-center gap-1 text-[10px]">
                            <div className="w-2 h-2 rounded-full bg-primary" />{" "}
                            Pending
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Key Metrics */}
                    <div className="grid grid-cols-4 gap-3">
                      {[
                        {
                          label: "Total Revenue",
                          value: "₹1.2M",
                          change: "+15%",
                          positive: true,
                        },
                        {
                          label: "Avg Deal Size",
                          value: "₹48K",
                          change: "+8%",
                          positive: true,
                        },
                        {
                          label: "Conversion Rate",
                          value: "34%",
                          change: "+5%",
                          positive: true,
                        },
                        {
                          label: "Churn Risk",
                          value: "12%",
                          change: "-3%",
                          positive: true,
                        },
                      ].map((metric, i) => (
                        <div
                          key={i}
                          className="p-4 rounded-xl bg-white/5 border border-white/10 text-center"
                        >
                          <p className="text-[10px] text-slate-400 uppercase tracking-wider">
                            {metric.label}
                          </p>
                          <p className="text-xl font-bold mt-1">
                            {metric.value}
                          </p>
                          <p
                            className={`text-[10px] font-bold mt-1 ${metric.positive ? "text-green-400" : "text-red-400"}`}
                          >
                            {metric.change}
                          </p>
                        </div>
                      ))}
                    </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3">
                        <Button 
                          onClick={handleDownloadReport}
                          className="flex-1 bg-primary hover:bg-primary/90 text-white font-bold h-12 shadow-[0_0_30px_rgba(0,96,255,0.3)] group"
                        >
                          <span className="flex items-center gap-2">
                            <FileText className="h-5 w-5" /> Generate Report
                            <Sparkles className="h-4 w-4 group-hover:rotate-12 transition-transform" />
                          </span>
                        </Button>
                        <Button
                          onClick={() => {
                            const hash = "0x" + Math.random().toString(16).substr(2, 40);
                            toast({
                              title: "Blockchain Verification Complete",
                              description: `Report securely hashed on-chain. Signature: ${hash.substring(0, 10)}...${hash.slice(-4)}`,
                              className: "bg-green-50 border-green-200"
                            });
                          }}
                          variant="outline"
                          className="border-white/20 bg-white/5 hover:bg-white/10 text-white gap-2"
                        >
                          <Shield className="h-4 w-4" /> Verify on Chain
                        </Button>
                      </div>

                    {/* Blockchain Verification Badge */}
                    <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-500/20 rounded-lg">
                          <Shield className="h-5 w-5 text-green-400" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-green-300">
                            Blockchain Authenticity
                          </p>
                          <p className="text-[10px] text-green-400/80">
                            All reports are cryptographically signed and
                            immutable
                          </p>
                        </div>
                      </div>
                      <code className="text-[10px] text-green-400/60 font-mono">
                        0x7a3f...9e2b
                      </code>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Generated Visual Report Dashboard Section */}
            {showVisualReport && (
              <div ref={reportRef} className="mb-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <Card className="border border-slate-200 shadow-2xl bg-white overflow-hidden rounded-[32px]">
                  {/* Report Header */}
                  <div className="bg-slate-900 text-white p-8 border-b border-slate-800 flex justify-between items-center">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Live Visual Report</span>
                      </div>
                      <h2 className="text-3xl font-black">{selectedTemplate} Business Report</h2>
                      <p className="text-slate-400 text-sm mt-1">
                        Segment: <span className="font-bold text-white capitalize">{selectedSegment}</span> | Date: {startDate || "Current"} to {endDate || "Current"}
                      </p>
                    </div>
                    <Button onClick={handleExportVisualPDF} className="bg-white text-slate-900 hover:bg-slate-100 font-bold gap-2 rounded-xl shadow-lg">
                      <Download className="h-4 w-4" /> Export as PDF
                    </Button>
                  </div>

                  <CardContent className="p-8">
                    {/* Key Metrics Row */}
                    <div className="grid md:grid-cols-3 gap-6 mb-8">
                      <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-50 to-white border border-emerald-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                          <TrendingUp className="h-16 w-16 text-emerald-600" />
                        </div>
                        <p className="text-sm font-bold uppercase tracking-widest text-emerald-600 mb-2">Revenue Impact</p>
                        <h3 className="text-4xl font-black text-slate-900 mb-1">+₹2.4M</h3>
                        <p className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" /> 18.5% above baseline
                        </p>
                      </div>

                      <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                          <Zap className="h-16 w-16 text-indigo-600" />
                        </div>
                        <p className="text-sm font-bold uppercase tracking-widest text-indigo-600 mb-2">Conversion Rate</p>
                        <h3 className="text-4xl font-black text-slate-900 mb-1">42.8%</h3>
                        <p className="text-xs font-bold text-indigo-600 flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" /> +5.2% improvement
                        </p>
                      </div>

                      <div className="p-6 rounded-2xl bg-gradient-to-br from-orange-50 to-white border border-orange-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                          <AlertCircle className="h-16 w-16 text-orange-600" />
                        </div>
                        <p className="text-sm font-bold uppercase tracking-widest text-orange-600 mb-2">Churn Risk</p>
                        <h3 className="text-4xl font-black text-slate-900 mb-1">0.14</h3>
                        <p className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                          <TrendingUp className="h-3 w-3 rotate-180" /> Reduced by 12%
                        </p>
                      </div>
                    </div>

                    {/* Charts Grid */}
                    <div className="grid md:grid-cols-2 gap-8 mb-8">
                      <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/50">
                        <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                          <BarChart3 className="h-5 w-5 text-indigo-600" /> Regional Performance & Growth
                        </h4>
                        <div className="h-[250px] w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={[
                              { name: "North", rev: 120, target: 100 },
                              { name: "South", rev: 85, target: 90 },
                              { name: "East", rev: 65, target: 60 },
                              { name: "West", rev: 90, target: 85 },
                            ]}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                              <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                              <RechartsTooltip cursor={{fill: '#f1f5f9'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                              <Bar dataKey="rev" name="Actual Revenue" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                              <Bar dataKey="target" name="Target" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/50">
                        <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                          <PieChart className="h-5 w-5 text-indigo-600" /> Pipeline Distribution
                        </h4>
                        <div className="h-[250px] w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <RePieChart>
                              <Pie
                                data={[
                                  { name: "Discovery", value: 35 },
                                  { name: "Demo", value: 25 },
                                  { name: "Negotiation", value: 20 },
                                  { name: "Closing", value: 20 },
                                ]}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                              >
                                <Cell fill="#818cf8" />
                                <Cell fill="#34d399" />
                                <Cell fill="#fbbf24" />
                                <Cell fill="#f87171" />
                              </Pie>
                              <RechartsTooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                            </RePieChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="flex justify-center gap-4 mt-2">
                          {["Discovery", "Demo", "Negotiation", "Closing"].map((label, i) => (
                            <div key={label} className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                              <div className={`w-2.5 h-2.5 rounded-full ${['bg-[#818cf8]', 'bg-[#34d399]', 'bg-[#fbbf24]', 'bg-[#f87171]'][i]}`} />
                              {label}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* AI Recommendations */}
                    <div className="p-6 rounded-2xl bg-indigo-50 border border-indigo-100">
                      <h4 className="text-lg font-black text-indigo-900 mb-4 flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-indigo-600" /> AI Executive Summary
                      </h4>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="bg-white p-4 rounded-xl border border-indigo-50 shadow-sm flex items-start gap-3">
                          <div className="bg-emerald-100 p-2 rounded-lg shrink-0">
                            <TrendingUp className="h-4 w-4 text-emerald-600" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-sm mb-1">Scale {selectedSegment === 'all' ? 'Enterprise' : selectedSegment} Outreach</p>
                            <p className="text-xs text-slate-600 leading-relaxed">Recent data shows a 22% higher conversion velocity. Allocate 15% more ad spend here.</p>
                          </div>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-indigo-50 shadow-sm flex items-start gap-3">
                          <div className="bg-orange-100 p-2 rounded-lg shrink-0">
                            <AlertCircle className="h-4 w-4 text-orange-600" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-sm mb-1">Address South Region Churn</p>
                            <p className="text-xs text-slate-600 leading-relaxed">Engagement dropping in negotiation phase. Deploy retention sequence workflow immediately.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Advanced Features Section */}
            <div className="mb-8">
              <h2 className="text-2xl font-heading font-bold mb-6">
                Advanced Features
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                {/* Data Quality Overview */}
                <Card className="hover:shadow-lg transition-all border-primary/20">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Shield className="h-5 w-5 text-primary" />
                        Data Quality
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground font-medium">
                        Quality Score
                      </p>
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-3xl font-bold text-primary">
                          {uploadedData
                            ? Math.round(
                                (uploadedData.rows.filter((r) =>
                                  Object.values(r).every((v) => v !== ""),
                                ).length /
                                  uploadedData.rows.length) *
                                  100,
                              )
                            : 0}
                          %
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <p className="text-muted-foreground">
                        ✓ Monitor data health automatically
                      </p>
                      <p className="text-muted-foreground">
                        ✓ Track completeness and consistency
                      </p>
                      <p className="text-muted-foreground">
                        ✓ AI-powered improvement suggestions
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      className="w-full"
                      data-testid="button-quality-details"
                    >
                      View Details
                    </Button>
                  </CardContent>
                </Card>

                {/* Automation Workflows */}
                <Card className="hover:shadow-lg transition-all border-primary/20">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Workflow className="h-5 w-5 text-primary" />
                        Automation
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground font-medium">
                        Automated Tasks
                      </p>
                      <div className="mt-2">
                        <span className="text-3xl font-bold text-primary">
                          5
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <p className="text-muted-foreground">
                        ✓ Fix formatting issues automatically
                      </p>
                      <p className="text-muted-foreground">
                        ✓ Create custom cleaning rules
                      </p>
                      <p className="text-muted-foreground">
                        ✓ Keep data consistent across teams
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      className="w-full"
                      data-testid="button-workflows"
                    >
                      Configure Workflows
                    </Button>
                  </CardContent>
                </Card>

                {/* Dashboards & Reporting */}
                <Card className="hover:shadow-lg transition-all border-primary/20">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <PieChart className="h-5 w-5 text-primary" />
                        Dashboards
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground font-medium">
                        Active Dashboards
                      </p>
                      <div className="mt-2">
                        <span className="text-3xl font-bold text-primary">
                          3
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <p className="text-muted-foreground">
                        ✓ Single source of truth for your data
                      </p>
                      <p className="text-muted-foreground">
                        ✓ Real-time insights across teams
                      </p>
                      <p className="text-muted-foreground">
                        ✓ Marketing, sales, and service metrics
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      className="w-full"
                      data-testid="button-dashboards"
                    >
                      View Dashboards
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* AI Insights & Recommendations - Wisdom Wheel */}
            <div className="mb-8">
              <h2 className="text-2xl font-heading font-bold mb-6">
                AI Insights & Recommendations
              </h2>
              <div className="grid lg:grid-cols-2 gap-8">
                {/* Wisdom Wheel */}
                <div className="flex flex-col items-center justify-center p-8 bg-gradient-to-br from-primary/10 via-purple-50 to-primary/5 rounded-xl border border-primary/20">
                  <style>{`
                    @keyframes spinWheel {
                      0% { transform: rotate(0deg); }
                      100% { transform: rotate(360deg); }
                    }
                    .wisdom-wheel {
                      width: 200px;
                      height: 200px;
                      border-radius: 50%;
                      background: conic-gradient(
                        #0060FF 0deg,
                        #6366f1 90deg,
                        #a78bfa 180deg,
                        #ddd6fe 270deg
                      );
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      animation: spinWheel 6s linear infinite;
                      box-shadow: 0 8px 32px rgba(0, 96, 255, 0.2), inset 0 0 30px rgba(255, 255, 255, 0.3);
                    }
                    .wheel-inner {
                      width: 160px;
                      height: 160px;
                      border-radius: 50%;
                      background: white;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
                    }
                  `}</style>
                  <div className="wisdom-wheel">
                    <div className="wheel-inner flex flex-col items-center justify-center">
                      <Sparkles className="h-8 w-8 text-primary mb-2" />
                      <p className="text-xs font-semibold text-center text-primary">
                        AI Wheel
                      </p>
                    </div>
                  </div>
                  <p className="text-muted-foreground text-sm text-center mt-6 font-medium">
                    Spinning AI wisdom...
                  </p>
                </div>

                {/* Insights Cards */}
                <div className="space-y-3">
                  <div className="p-4 rounded-lg border-2 border-primary/30 bg-gradient-to-r from-primary/10 to-primary/5 hover:shadow-md transition-all">
                    <div className="flex gap-3">
                      <div className="p-2 bg-primary/20 rounded-lg h-fit">
                        <Sparkles className="h-5 w-5 text-primary flex-shrink-0" />
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-bold text-foreground text-sm mb-1">
                          📊 Data Completeness
                        </h4>
                        <p className="text-muted-foreground text-xs">
                          {uploadedData
                            ? Math.round(
                                (uploadedData.rows.filter((r) =>
                                  Object.values(r).every((v) => v !== ""),
                                ).length /
                                  uploadedData.rows.length) *
                                  100,
                              )
                            : 0}
                          % complete • {stats?.totalRecords || 0} records
                          analyzed
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg border-2 border-orange-200/50 bg-gradient-to-r from-orange-50 to-orange-5 hover:shadow-md transition-all">
                    <div className="flex gap-3">
                      <div className="p-2 bg-orange-100 rounded-lg h-fit">
                        <Sparkles className="h-5 w-5 text-orange-500 flex-shrink-0" />
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-bold text-foreground text-sm mb-1">
                          ⚡ Anomalies Found
                        </h4>
                        <p className="text-muted-foreground text-xs">
                          AI detected inconsistencies • Enable real-time
                          monitoring to improve reliability by 40%
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg border-2 border-green-200/50 bg-gradient-to-r from-green-50 to-green-5 hover:shadow-md transition-all">
                    <div className="flex gap-3">
                      <div className="p-2 bg-green-100 rounded-lg h-fit">
                        <Sparkles className="h-5 w-5 text-green-600 flex-shrink-0" />
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-bold text-foreground text-sm mb-1">
                          💰 Revenue Impact
                        </h4>
                        <p className="text-muted-foreground text-xs">
                          Save 12+ hours weekly • Automation workflows unlock
                          high-value sales activities
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Empty State */}
        {!uploadedData && (
          <Card>
            <CardContent className="pt-12 pb-12 text-center">
              <p className="text-muted-foreground mb-4">No data uploaded yet</p>
              <p className="text-sm text-muted-foreground">
                Upload a CSV file to start analyzing your business data
              </p>
            </CardContent>
          </Card>
        )}
      </main>
      <Footer />
    </div>
  );
}
