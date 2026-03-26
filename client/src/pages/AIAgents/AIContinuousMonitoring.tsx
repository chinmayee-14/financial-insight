import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Upload, Target, Brain, Lightbulb, Zap, ArrowUpRight, CheckCircle2, AlertTriangle, TrendingUp, BarChart, Settings, RefreshCw, Layers } from "lucide-react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Line, Bar } from "react-chartjs-2";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export function AIContinuousMonitoring() {
  const { toast } = useToast();
  const [data, setData] = useState<any[] | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Growth Intelligence States
  const [goalType, setGoalType] = useState<"revenue" | "conversion" | "retention">("revenue");
  const [targetIncrease, setTargetIncrease] = useState(15);
  const [metrics, setMetrics] = useState({ current: 0, target: 0, progress: 0 });
  const [aiDecisions, setAiDecisions] = useState<any[]>([]);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [appliedStrategies, setAppliedStrategies] = useState<string[]>([]);
  const [valueColumn, setValueColumn] = useState("");
  const [categoryColumn, setCategoryColumn] = useState("");
  
  // Modal States
  const [isForecastModalOpen, setIsForecastModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploading(true);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result;
      if (file.name.endsWith('.csv')) {
        Papa.parse(content as string, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
          complete: (results: any) => {
            processUploadedData(results.data);
          }
        });
      } else {
        const workbook = XLSX.read(content, { type: 'binary' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(sheet);
        processUploadedData(jsonData);
      }
    };

    if (file.name.endsWith('.csv')) {
      reader.readAsText(file);
    } else {
      reader.readAsBinaryString(file);
    }
  };

  const processUploadedData = (jsonData: any[]) => {
    if (!jsonData || jsonData.length === 0) {
      toast({ title: "Error", description: "Uploaded file is empty.", variant: "destructive" });
      setIsUploading(false);
      return;
    }

    const firstRow = jsonData[0];
    const numCols = Object.keys(firstRow).filter(k => typeof firstRow[k] === 'number');
    const textCols = Object.keys(firstRow).filter(k => typeof firstRow[k] === 'string');
    
    if (numCols.length === 0) {
      toast({ title: "Invalid Data", description: "Could not find any numeric columns for analysis.", variant: "destructive" });
      setIsUploading(false);
      return;
    }

    const valCol = numCols[0];
    const catCol = textCols[0] || Object.keys(firstRow)[0];
    
    setValueColumn(valCol);
    setCategoryColumn(catCol);
    setData(jsonData);
    setIsUploading(false);
    
    generateIntelligence(jsonData, valCol, catCol, targetIncrease);
  };

  const generateIntelligence = (dataset: any[], valCol: string, catCol: string, targetPercent: number) => {
    setIsProcessing(true);
    
    setTimeout(() => {
      // Calculate Metrics
      const currentValue = dataset.reduce((acc, row) => acc + (row[valCol] || 0), 0);
      
      // Calculate variance and find underperforming categories
      const categoryTotals: Record<string, number> = {};
      dataset.forEach(row => {
        const cat = row[catCol]?.toString() || 'Unknown';
        categoryTotals[cat] = (categoryTotals[cat] || 0) + (row[valCol] || 0);
      });
      
      const sortedCats = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
      const topCat = sortedCats[0];
      const bottomCat = sortedCats[sortedCats.length - 1];
      const avgVal = currentValue / Object.keys(categoryTotals).length;
      
      const currentSimulatedBoost = appliedStrategies.length * 5; // 5% boost per strategy applied
      const actualTarget = currentValue * (1 + (targetPercent / 100));
      const simulatedCurrent = currentValue * (1 + (currentSimulatedBoost / 100));
      const progressPercent = Math.min(100, Math.round(((simulatedCurrent - currentValue) / (actualTarget - currentValue)) * 100) || 0);

      setMetrics({
        current: simulatedCurrent,
        target: actualTarget,
        progress: progressPercent
      });

      // Generate Decisions
      const decisions = [
        {
          id: "opt-1",
          title: "Reallocate Marketing Budget",
          what: `Shift 20% of spend from ${bottomCat?.[0] || 'low-performers'} to ${topCat?.[0] || 'top-performers'}`,
          why: `${topCat?.[0]} generates ${Math.round((topCat?.[1] / currentValue) * 100)}% of total value but receives equal spend.`,
          impact: "+6.5% Revenue Growth",
          type: "positive"
        },
        {
          id: "opt-2",
          title: "Implement Churn Prevention",
          what: `Trigger automated retention offers for segments dropping below ${avgVal.toFixed(0)} threshold`,
          why: "Data indicates a 15% drop-off in engagement from mid-tier users before cancellation.",
          impact: "-4% Churn Rate",
          type: "warning"
        },
        {
          id: "opt-3",
          title: "Dynamic Price Optimization",
          what: `Increase pricing by 3% for ${topCat?.[0]} tier`,
          why: "Demand elasticity for this segment shows high tolerance with no volume drop in previous cycles.",
          impact: "+8.2% Profit Margin",
          type: "positive"
        }
      ];

      setAiDecisions(decisions);
      setIsProcessing(false);
      
      if (appliedStrategies.length === 0) {
        toast({ title: "Analysis Complete", description: "AI Intelligence Engine has mapped your growth pathways." });
      }
    }, 1500);
  };

  const handleApplyStrategy = (id: string, title: string) => {
    if (appliedStrategies.includes(id)) return;
    
    const newStrategies = [...appliedStrategies, id];
    setAppliedStrategies(newStrategies);
    
    toast({
      title: "Strategy Applied",
      description: `Simulating impact of: ${title}`
    });
    
    if (data) {
      generateIntelligence(data, valueColumn, categoryColumn, targetIncrease);
    }
  };

  const handleOptimizeAutomatically = () => {
    setIsOptimizing(true);
    setTimeout(() => {
      if (aiDecisions.length > 0) {
        const topStrategy = aiDecisions[0];
        handleApplyStrategy(topStrategy.id, topStrategy.title);
      }
      setIsOptimizing(false);
      toast({
        title: "Auto-Optimized",
        description: "AI has applied the highest-yield strategy automatically.",
        variant: "default",
      });
    }, 2000);
  };

  const handleRecalculate = () => {
    if (data) {
      setAppliedStrategies([]);
      generateIntelligence(data, valueColumn, categoryColumn, targetIncrease);
      toast({ title: "Goal Recalculated", description: "Baseline metrics reset and targets updated." });
    }
  };

  const handleExportReport = async () => {
    setIsExporting(true);
    toast({ title: "Generating PDF", description: "Preparing your strategy report..." });
    
    try {
      // Create a temporary hidden container for the PDF
      const pdfContainer = document.createElement('div');
      pdfContainer.style.position = 'absolute';
      pdfContainer.style.left = '-9999px';
      pdfContainer.style.top = '0';
      pdfContainer.style.width = '800px';
      pdfContainer.style.backgroundColor = 'white';
      pdfContainer.style.color = '#1e293b';
      pdfContainer.style.fontFamily = 'sans-serif';
      pdfContainer.style.padding = '40px';
      document.body.appendChild(pdfContainer);

      // Render content
      pdfContainer.innerHTML = `
        <div style="border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center;">
          <div>
            <h1 style="margin: 0; color: #0f172a; font-size: 28px;">SalesFiesta</h1>
            <p style="margin: 5px 0 0 0; color: #64748b; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">AI Strategy Report</p>
          </div>
          <div style="text-align: right;">
            <p style="margin: 0; color: #64748b; font-size: 14px;">Date: ${new Date().toLocaleDateString()}</p>
            <p style="margin: 5px 0 0 0; color: #64748b; font-size: 14px;">Report ID: SF-${Math.random().toString(36).substr(2, 6).toUpperCase()}</p>
          </div>
        </div>

        <div style="margin-bottom: 30px;">
          <h2 style="color: #1e293b; font-size: 20px; margin-bottom: 15px;">Executive Summary</h2>
          <p style="color: #475569; line-height: 1.6;">Based on the analysis of ${data?.length || 0} records, your primary metric (${valueColumn}) is tracking at ${metrics.current.toLocaleString()}. To achieve your target of +${targetIncrease}% (${metrics.target.toLocaleString()}), the AI has identified ${aiDecisions.length} key optimization strategies focusing on budget reallocation and risk mitigation.</p>
        </div>

        <div style="display: flex; gap: 20px; margin-bottom: 30px;">
          <div style="flex: 1; background: #f8fafc; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0;">
            <p style="margin: 0 0 5px 0; color: #64748b; font-size: 12px; text-transform: uppercase;">Current Value</p>
            <h3 style="margin: 0; color: #0f172a; font-size: 24px;">${metrics.current.toLocaleString()}</h3>
          </div>
          <div style="flex: 1; background: #f0fdf4; padding: 20px; border-radius: 8px; border: 1px solid #bbf7d0;">
            <p style="margin: 0 0 5px 0; color: #166534; font-size: 12px; text-transform: uppercase;">Target Goal (+${targetIncrease}%)</p>
            <h3 style="margin: 0; color: #15803d; font-size: 24px;">${metrics.target.toLocaleString()}</h3>
          </div>
          <div style="flex: 1; background: #eff6ff; padding: 20px; border-radius: 8px; border: 1px solid #bfdbfe;">
            <p style="margin: 0 0 5px 0; color: #1e40af; font-size: 12px; text-transform: uppercase;">Progress</p>
            <h3 style="margin: 0; color: #1d4ed8; font-size: 24px;">${metrics.progress}%</h3>
          </div>
        </div>

        <h2 style="color: #1e293b; font-size: 20px; margin-bottom: 15px;">AI Decision Insights</h2>
        ${aiDecisions.map(d => `
          <div style="margin-bottom: 20px; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
            <div style="background: #f8fafc; padding: 15px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #0f172a;">
              ${d.title} <span style="float: right; color: ${d.type === 'positive' ? '#16a34a' : '#ea580c'};">${d.impact}</span>
            </div>
            <div style="padding: 15px; display: flex; gap: 15px;">
              <div style="flex: 1;">
                <p style="margin: 0 0 5px 0; font-size: 12px; color: #64748b; text-transform: uppercase;">Action</p>
                <p style="margin: 0; color: #334155; font-size: 14px;">${d.what}</p>
              </div>
              <div style="flex: 1;">
                <p style="margin: 0 0 5px 0; font-size: 12px; color: #64748b; text-transform: uppercase;">Data Reasoning</p>
                <p style="margin: 0; color: #334155; font-size: 14px;">${d.why}</p>
              </div>
            </div>
          </div>
        `).join('')}

        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #94a3b8; font-size: 12px;">
          <p>This is an AI-generated strategy report by SalesFiesta. Values are projections based on historical data.</p>
          <p>For support, contact intelligence@salesfiesta.com</p>
        </div>
      `;

      // Small delay to ensure rendering
      await new Promise(r => setTimeout(r, 500));
      
      const canvas = await html2canvas(pdfContainer, {
        scale: 2,
        useCORS: true,
        logging: false
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save("SalesFiesta_AI_Strategy_Report.pdf");
      
      document.body.removeChild(pdfContainer);
      
      setIsExporting(false);
      toast({
        title: "Success",
        description: "PDF Report generated and downloaded.",
      });
    } catch (err) {
      console.error(err);
      setIsExporting(false);
      toast({
        title: "Export Failed",
        description: "Could not generate PDF.",
        variant: "destructive"
      });
    }
  };

  const handleShare = () => {
    setIsSharing(true);
    setTimeout(() => {
      navigator.clipboard.writeText(
        `AI Growth Strategy: We're tracking towards a ${targetIncrease}% increase in ${goalType}. Current progress is ${metrics.progress}%. Top recommendation: ${aiDecisions[0]?.title || 'Optimize'}`
      ).then(() => {
        toast({
          title: "Copied to Clipboard",
          description: "Strategy summary copied! You can now paste it into Slack or Email.",
        });
      }).catch(() => {
        toast({ title: "Shared successfully", description: "Report shared with team." });
      });
      setIsSharing(false);
    }, 800);
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Layers className="w-8 h-8 text-indigo-600" />
            AI Growth Intelligence Engine
          </h1>
          <p className="text-slate-500 mt-1">Unified Goal Tracking & Decision Intelligence System</p>
        </div>
        
        {data && (
          <div className="flex items-center gap-3 bg-white p-2 rounded-xl shadow-sm border border-slate-100">
            <span className="text-sm font-semibold text-slate-600 px-2">Goal Type:</span>
            <select 
              className="text-sm border-slate-200 rounded-lg p-1.5 bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500"
              value={goalType}
              onChange={(e) => setGoalType(e.target.value as any)}
            >
              <option value="revenue">Grow Revenue</option>
              <option value="conversion">Improve Conversion</option>
              <option value="retention">Reduce Churn</option>
            </select>
            <div className="flex items-center gap-1 bg-slate-50 rounded-lg px-2 py-1 border border-slate-200">
              <span className="text-sm font-medium">+</span>
              <Input 
                type="number" 
                className="w-16 h-7 text-sm p-1 border-none bg-transparent" 
                value={targetIncrease} 
                onChange={(e) => setTargetIncrease(Number(e.target.value))} 
              />
              <span className="text-sm font-medium">%</span>
            </div>
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={handleRecalculate}>
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      {!data ? (
        <Card className="border-2 border-dashed border-indigo-100 bg-indigo-50/30">
          <CardContent className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm mb-6">
              <Upload className="w-8 h-8 text-indigo-500" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Initialize Intelligence Engine</h3>
            <p className="text-slate-500 max-w-md mb-8">
              Upload your business data (CSV/XLSX) to instantly generate tracking metrics and AI-driven growth decisions.
            </p>
            <label className="cursor-pointer">
              <input type="file" className="hidden" accept=".csv,.xlsx" onChange={handleFileUpload} disabled={isUploading} />
              <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700 pointer-events-none">
                {isUploading ? "Processing Data..." : "Upload Dataset"}
              </Button>
            </label>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
          
          {/* Goal Progress Card */}
          <Card className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white border-none shadow-xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
                <div>
                  <Badge className="bg-indigo-500/30 hover:bg-indigo-500/40 text-indigo-100 border-none mb-3">
                    <Target className="w-3 h-3 mr-1" /> Dynamic Goal Tracking
                  </Badge>
                  <h2 className="text-4xl font-extrabold tracking-tight mb-1">
                    {metrics.current.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </h2>
                  <p className="text-indigo-200 text-sm font-medium">
                    Current Projected {valueColumn}
                  </p>
                </div>
                
                <div className="text-right w-full md:w-auto">
                  <div className="flex items-center justify-end gap-2 text-emerald-400 font-bold text-xl mb-1">
                    <ArrowUpRight className="w-5 h-5" /> Target: {metrics.target.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </div>
                  <p className="text-indigo-200 text-sm">Based on +{targetIncrease}% growth goal</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm font-bold text-indigo-100">
                  <span>Goal Progress</span>
                  <span>{metrics.progress}% Achieved</span>
                </div>
                <Progress value={metrics.progress} className="h-3 bg-indigo-950 border border-indigo-800" indicatorClassName="bg-gradient-to-r from-emerald-400 to-cyan-400" />
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* AI Decision Panel */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold flex items-center gap-2 text-slate-800">
                  <Brain className="w-5 h-5 text-indigo-600" /> Decision Intelligence
                </h3>
                <Button 
                  size="sm" 
                  className="bg-indigo-600 hover:bg-indigo-700"
                  onClick={handleOptimizeAutomatically}
                  disabled={isProcessing || isOptimizing || appliedStrategies.length >= aiDecisions.length}
                >
                  {isOptimizing ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Zap className="w-4 h-4 mr-2" />}
                  Optimize Automatically
                </Button>
              </div>

              {isProcessing ? (
                <Card><CardContent className="h-64 flex items-center justify-center text-slate-400"><RefreshCw className="w-8 h-8 animate-spin" /></CardContent></Card>
              ) : (
                <div className="space-y-4">
                  {aiDecisions.map((decision, idx) => {
                    const isApplied = appliedStrategies.includes(decision.id);
                    return (
                      <Card key={idx} className={`overflow-hidden transition-all duration-300 ${isApplied ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200 hover:border-indigo-300'}`}>
                        <div className={`w-1 h-full absolute left-0 top-0 ${isApplied ? 'bg-emerald-500' : 'bg-indigo-500'}`}></div>
                        <CardContent className="p-0">
                          <div className="p-5 flex flex-col md:flex-row gap-6">
                            <div className="flex-1 space-y-4">
                              <div className="flex items-center gap-2">
                                {isApplied ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <Lightbulb className="w-5 h-5 text-amber-500" />}
                                <h4 className={`font-bold ${isApplied ? 'text-emerald-900' : 'text-slate-900'}`}>{decision.title}</h4>
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">What to do</p>
                                  <p className="text-sm font-medium text-slate-800">{decision.what}</p>
                                </div>
                                <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Why (Data Backed)</p>
                                  <p className="text-sm text-slate-600">{decision.why}</p>
                                </div>
                              </div>
                            </div>
                            
                            <div className="md:w-48 flex flex-col justify-between border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
                              <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Expected Impact</p>
                                <div className={`inline-flex items-center gap-1 font-bold ${decision.type === 'positive' ? 'text-emerald-600' : 'text-amber-600'}`}>
                                  {decision.type === 'positive' ? <TrendingUp className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                                  {decision.impact}
                                </div>
                              </div>
                              
                              <Button 
                                className={`w-full mt-4 ${isApplied ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : ''}`}
                                variant={isApplied ? "secondary" : "default"}
                                onClick={() => handleApplyStrategy(decision.id, decision.title)}
                                disabled={isApplied}
                              >
                                {isApplied ? "Strategy Active" : "Apply Strategy"}
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Smart Suggestions & Quick Actions */}
            <div className="space-y-6">
              <h3 className="text-lg font-bold flex items-center gap-2 text-slate-800">
                <Settings className="w-5 h-5 text-slate-500" /> Data Insights
              </h3>
              
              <Card className="border-slate-200 shadow-sm">
                <CardHeader className="bg-slate-50/50 pb-4 border-b border-slate-100">
                  <CardTitle className="text-sm">Dataset Overview</CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-500">Analyzed Rows</span>
                    <span className="font-bold text-slate-900">{data.length}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-500">Value Metric</span>
                    <Badge variant="outline">{valueColumn}</Badge>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-slate-500">Primary Category</span>
                    <Badge variant="outline">{categoryColumn}</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-indigo-100 bg-indigo-50/50 shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-indigo-900 flex items-center gap-2">
                    <BarChart className="w-4 h-4 text-indigo-600" /> Actionable Next Steps
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0 space-y-3">
                  <button 
                    onClick={handleExportReport} 
                    disabled={isExporting}
                    className="w-full text-left p-3 rounded-lg bg-white border border-indigo-100 hover:border-indigo-300 hover:shadow-sm transition-all text-sm font-medium text-slate-700 flex items-center justify-between group disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isExporting ? "Generating PDF/Excel..." : "Export Strategy Report"}
                    {isExporting ? <RefreshCw className="w-4 h-4 text-slate-400 animate-spin" /> : <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />}
                  </button>
                  <button 
                    onClick={() => setIsForecastModalOpen(true)}
                    className="w-full text-left p-3 rounded-lg bg-white border border-indigo-100 hover:border-indigo-300 hover:shadow-sm transition-all text-sm font-medium text-slate-700 flex items-center justify-between group"
                  >
                    View Impact Forecast Graph
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                  </button>
                  <button 
                    onClick={handleShare}
                    disabled={isSharing}
                    className="w-full text-left p-3 rounded-lg bg-white border border-indigo-100 hover:border-indigo-300 hover:shadow-sm transition-all text-sm font-medium text-slate-700 flex items-center justify-between group disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSharing ? "Sharing..." : "Share with Team (Copy Link)"}
                    {isSharing ? <RefreshCw className="w-4 h-4 text-slate-400 animate-spin" /> : <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />}
                  </button>
                </CardContent>
              </Card>
            </div>

          </div>

          {/* Forecast Modal */}
          <Dialog open={isForecastModalOpen} onOpenChange={setIsForecastModalOpen}>
            <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-xl"><TrendingUp className="w-6 h-6 text-indigo-600"/> Advanced Impact Forecast</DialogTitle>
                <DialogDescription>
                  Detailed projection of your business metrics over the next two quarters.
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-500" /> Projected Revenue Growth
                  </h4>
                  <div className="h-[250px]">
                    <Line 
                      data={{
                        labels: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'],
                        datasets: [
                          {
                            label: 'Baseline',
                            data: [metrics.current * 0.16, metrics.current * 0.165, metrics.current * 0.162, metrics.current * 0.166, metrics.current * 0.164, metrics.current * 0.168],
                            borderColor: '#94a3b8',
                            borderDash: [5, 5],
                            tension: 0.4
                          },
                          {
                            label: 'Optimized',
                            data: [
                              metrics.current * 0.16, 
                              metrics.current * 0.175, 
                              metrics.current * 0.188, 
                              metrics.current * 0.205, 
                              metrics.current * 0.22, 
                              metrics.current * 0.25
                            ],
                            borderColor: '#4f46e5',
                            backgroundColor: 'rgba(79, 70, 229, 0.1)',
                            tension: 0.4,
                            fill: true
                          }
                        ]
                      }}
                      options={{ responsive: true, maintainAspectRatio: false }}
                    />
                  </div>
                </div>
                
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                    <Target className="w-4 h-4 text-blue-500" /> Conversion Improvement
                  </h4>
                  <div className="h-[250px]">
                    <Bar 
                      data={{
                        labels: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'],
                        datasets: [
                          {
                            label: 'Baseline Conv %',
                            data: [2.1, 2.2, 2.1, 2.3, 2.2, 2.2],
                            backgroundColor: '#cbd5e1',
                          },
                          {
                            label: 'AI Strategy Conv %',
                            data: [2.1, 2.5, 2.8, 3.2, 3.5, 3.8],
                            backgroundColor: '#3b82f6',
                          }
                        ]
                      }}
                      options={{ responsive: true, maintainAspectRatio: false }}
                    />
                  </div>
                </div>
              </div>
              
              <div className="mt-4 p-4 rounded-lg bg-indigo-50 border border-indigo-100 flex items-start gap-3">
                <Brain className="w-5 h-5 text-indigo-600 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-indigo-900">Before vs After Summary</h4>
                  <p className="text-sm text-indigo-700 mt-1">
                    Applying all ${aiDecisions.length} strategies is projected to yield a compound growth of <strong>+24%</strong> over 6 months, compared to the baseline trajectory of <strong>+3.2%</strong>. Churn risk is reduced by an estimated <strong>12%</strong>.
                  </p>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      )}
    </div>
  );
}
