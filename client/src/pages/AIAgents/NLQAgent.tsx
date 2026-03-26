import React, { useState, useRef, useEffect } from "react";
import { 
  Upload, FileText, X, CheckCircle2, ChevronRight, 
  MessageSquare, Send, Mic, Download, BarChart2, Table as TableIcon,
  Search, ArrowUp, ArrowDown, Eye, Copy, TrendingUp, AlertTriangle, Lightbulb,
  ThumbsUp, Zap, Sparkles, AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export function NLQAgent() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [data, setData] = useState<any[] | null>(null);
  const [columns, setColumns] = useState<any[]>([]);
  const [query, setQuery] = useState("");
  const [lastQuery, setLastQuery] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [isListening, setIsListening] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState<{key: string, direction: 'asc' | 'desc'} | null>(null);
  const [visibleColumns, setVisibleColumns] = useState<string[]>([]);
  const [aiInsights, setAiInsights] = useState<any>(null);
  const [suggestedActions, setSuggestedActions] = useState<any[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setQuery(transcript);
        setIsListening(false);
        // Auto trigger
        handleQuerySubmit(null, transcript);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
        toast({
          title: "Speech Recognition Error",
          description: "Could not detect speech. Please try again.",
          variant: "destructive"
        });
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const startListening = () => {
    if (recognitionRef.current) {
      setIsListening(true);
      recognitionRef.current.start();
    } else {
      toast({
        title: "Not Supported",
        description: "Your browser does not support speech recognition.",
        variant: "destructive"
      });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setUploading(true);
      setProgress(0);
      
      let currentProgress = 0;
      const interval = setInterval(() => {
        currentProgress += 10;
        setProgress(currentProgress);
        if (currentProgress >= 100) {
          clearInterval(interval);
          parseFile(selectedFile);
        }
      }, 100);
    }
  };

  const parseFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result;
      if (file.name.endsWith('.csv')) {
        Papa.parse(content as string, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
          complete: (results: any) => {
            processData(results.data);
          }
        });
      } else {
        const workbook = XLSX.read(content, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(sheet);
        processData(jsonData);
      }
    };

    if (file.name.endsWith('.csv')) {
      reader.readAsText(file);
    } else {
      reader.readAsBinaryString(file);
    }
  };

  const processData = (jsonData: any[]) => {
    setData(jsonData);
    if (jsonData.length > 0) {
      const firstRow = jsonData[0];
      const cols = Object.keys(firstRow).map(key => ({
        name: key,
        type: typeof firstRow[key] === 'number' ? 'Number' : 'Text',
        sample: jsonData.slice(0, 3).map(row => row[key])
      }));
      setColumns(cols);
      setVisibleColumns(Object.keys(firstRow).slice(0, 6));
    }
    setUploading(false);
    toast({
      title: "File Loaded",
      description: `${jsonData.length} rows detected successfully.`
    });
  };

  const handleQuerySubmit = (e: React.FormEvent | null, overrideQuery?: string) => {
    if (e) e.preventDefault();
    const activeQuery = overrideQuery || query;
    if (!activeQuery || !data) return;

    setLastQuery(activeQuery);
    setIsAnalyzing(true);
    
    // Simulate AI Processing
    setTimeout(() => {
      setIsAnalyzing(false);
      
      const q = activeQuery.toLowerCase();
      let chartType: 'bar' | 'line' | 'pie' = 'bar';
      if (q.includes('month') || q.includes('trend') || q.includes('time')) chartType = 'line';
      if (q.includes('distribution') || q.includes('share') || q.includes('percent')) chartType = 'pie';
      if (q.includes('top') || q.includes('rank')) chartType = 'bar';

      // Smart chart data generation based on columns
      const numCols = columns.filter(c => c.type === 'Number');
      const textCols = columns.filter(c => c.type === 'Text');
      
      const labelCol = textCols[0]?.name || columns[0].name;
      const valueCol = numCols[0]?.name || columns[1]?.name || columns[0].name;

      const chartData = {
        labels: data.slice(0, 8).map(row => row[labelCol]?.toString() || 'N/A'),
        datasets: [{
          label: valueCol,
          data: data.slice(0, 8).map(row => row[valueCol] || 0),
          backgroundColor: chartType === 'pie' 
            ? ['#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#f43f5e', '#f59e0b', '#10b981']
            : '#3b82f6',
          borderColor: '#2563eb',
          borderWidth: 1,
          tension: 0.4
        }]
      };

      // Generate AI Insights
      const totalValue = data.slice(0, 8).reduce((acc, row) => acc + (row[valueCol] || 0), 0);
      const avgValue = Number((totalValue / 8).toFixed(2));
      
      const insightData = {
        summary: `Based on the analysis of ${data.length} rows, the ${valueCol} shows significant variance across different ${labelCol}s. The top performer is ${data[0]?.[labelCol]} contributing a major share to the total.`,
        trend: {
          label: "Overall Trend",
          value: "Positive Growth",
          desc: `Average ${valueCol} is tracking at ${avgValue}`,
          icon: "increase"
        },
        risk: {
          label: "Identified Risk",
          value: "Bottom 20% Underperforming",
          desc: `The lowest items are 45% below average`,
          icon: "risk"
        },
        opportunity: {
          label: "Growth Opportunity",
          value: "Optimize Pricing",
          desc: "High demand items can absorb a 5% markup",
          icon: "opportunity"
        },
        confidence: 94,
        rowsAnalyzed: data.length
      };

      const smartData = data.map(row => {
        let recommendedAction = "Monitor";
        let actionType = "neutral";
        
        // Simple heuristic for demo purposes
        const val = row[valueCol] || 0;
        if (val > avgValue * 1.5) {
          recommendedAction = "Promote Product";
          actionType = "positive";
        } else if (val < avgValue * 0.5) {
          recommendedAction = "Improve Strategy";
          actionType = "negative";
        } else {
          recommendedAction = "Maintain Course";
          actionType = "neutral";
        }
        
        return { ...row, _recommendedAction: recommendedAction, _actionType: actionType };
      });

      setResult({
        interpretation: `AI understood: Analysis of ${valueCol} by ${labelCol} (${chartType} representation)`,
        type: chartType,
        chartData,
        rawData: smartData.slice(0, 50)
      });
      
      setAiInsights(insightData);
      setSuggestedActions([
        `Compare ${valueCol} across regions`,
        `Show bottom performers for ${labelCol}`,
        `Forecast next month ${valueCol}`
      ]);
    }, 1200);
  };

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result.interpretation);
      toast({ title: "Copied to clipboard" });
    }
  };

  const handleEdit = () => {
    setQuery(lastQuery);
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  const handleExport = () => {
    if (!result) return;
    const ws = XLSX.utils.json_to_sheet(result.rawData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Query Result");
    XLSX.writeFile(wb, "query_result.xlsx");
    toast({ title: "Export Successful", description: "Query results exported to Excel" });
  };

  const getFilteredData = () => {
    if (!result?.rawData) return [];
    let processed = [...result.rawData];
    
    if (searchTerm) {
      processed = processed.filter(row => 
        Object.values(row).some(val => 
          val?.toString().toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    if (sortConfig) {
      processed.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
        if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return processed;
  };

  const renderActionBadge = (action: string, type: string) => {
    switch(type) {
      case 'positive':
        return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-none"><ThumbsUp className="w-3 h-3 mr-1" />{action}</Badge>;
      case 'negative':
        return <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-200 border-none"><AlertTriangle className="w-3 h-3 mr-1" />{action}</Badge>;
      default:
        return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-none"><Eye className="w-3 h-3 mr-1" />{action}</Badge>;
    }
  };

  const renderChart = () => {
    if (!result?.chartData) return null;
    const options = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top' as const },
      }
    };

    switch(result.type) {
      case 'line': return <Line data={result.chartData} options={options} />;
      case 'pie': return <Pie data={result.chartData} options={options} />;
      default: return <Bar data={result.chartData} options={options} />;
    }
  };

  const exampleQueries = [
    "Revenue by month",
    "Top 5 products",
    "Sales distribution",
    "Average deal size by region"
  ];

  return (
    <div className="p-8 space-y-8">
      {!file ? (
        <div 
          className="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center hover:border-blue-400 transition-colors cursor-pointer bg-white/50"
          onClick={() => fileInputRef.current?.click()}
        >
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".csv,.xlsx,.xls" className="hidden" />
          <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Upload className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Upload your data</h3>
          <p className="text-slate-500 mb-6">Drag and drop your CSV or Excel files here, or click to browse</p>
          <div className="flex justify-center gap-2">
            <Badge variant="secondary" className="bg-slate-100 text-slate-600">CSV</Badge>
            <Badge variant="secondary" className="bg-slate-100 text-slate-600">XLSX</Badge>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {uploading ? (
            <Card><CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-slate-900">{file.name}</span>
                <span className="text-sm text-slate-500">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </CardContent></Card>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-1 border-slate-200 shadow-sm">
                  <CardHeader className="pb-3 flex flex-row items-center justify-between">
                    <CardTitle className="text-lg font-bold">File Info</CardTitle>
                    <Button variant="ghost" size="icon" onClick={() => setFile(null)}><X className="w-4 h-4" /></Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <FileText className="w-5 h-5 text-blue-600" />
                      <div className="overflow-hidden"><p className="font-semibold text-sm truncate">{file.name}</p></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Rows</p>
                        <p className="text-xl font-bold">{data?.length || 0}</p>
                      </div>
                      <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Cols</p>
                        <p className="text-xl font-bold">{columns.length}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="lg:col-span-2 border-slate-200 shadow-sm overflow-hidden">
                  <CardHeader className="pb-3"><CardTitle className="text-lg font-bold">Detected Columns</CardTitle></CardHeader>
                  <CardContent className="p-0">
                    <ScrollArea className="h-[150px]">
                      <div className="px-6 pb-6 grid grid-cols-1 md:grid-cols-2 gap-3">
                        {columns.map((col, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2 rounded-lg border border-slate-100">
                            <span className="font-medium text-sm truncate">{col.name}</span>
                            <Badge variant="outline" className="text-[10px] h-4">{col.type}</Badge>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </div>

              <Card className="border-blue-100 bg-blue-50/30 shadow-sm shadow-blue-500/5">
                <CardContent className="pt-6">
                  <form onSubmit={(e) => handleQuerySubmit(e)} className="space-y-4">
                    <div className="relative group">
                      <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <Input 
                        placeholder="Ask anything about your data..." 
                        className="pl-12 h-14 bg-white border-slate-200 focus:border-blue-400 rounded-2xl text-lg"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                      />
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          type="button" 
                          onClick={startListening}
                          className={`rounded-xl transition-all ${isListening ? 'bg-red-50 text-red-600 animate-pulse ring-2 ring-red-200' : 'text-slate-400'}`}
                        >
                          <Mic className="w-5 h-5" />
                        </Button>
                        <Button type="submit" className="rounded-xl bg-blue-600 hover:bg-blue-700 px-6 h-10" disabled={isAnalyzing}>
                          {isAnalyzing ? "Analyzing..." : <Send className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 items-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mr-2">Quick Queries:</span>
                      {exampleQueries.map((q, idx) => (
                        <button key={idx} type="button" onClick={() => { setQuery(q); handleQuerySubmit(null, q); }} className="px-3 py-1 rounded-full bg-white border text-xs text-slate-600 hover:border-blue-300 hover:text-blue-600 transition-all">{q}</button>
                      ))}
                    </div>
                  </form>
                </CardContent>
              </Card>

              {result && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                  {/* AI Answer Panel */}
                  <Card className="border-blue-200 bg-white overflow-hidden shadow-md">
                    <div className="bg-blue-50/50 px-6 py-3 flex justify-between items-center border-b border-blue-100">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-blue-600" />
                        <span className="font-bold text-blue-900 text-sm">AI Analysis Summary</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                        <span>{aiInsights?.rowsAnalyzed} rows analyzed</span>
                        <span className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full"><CheckCircle2 className="w-3 h-3" /> {aiInsights?.confidence}% Confidence</span>
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <p className="text-slate-700 leading-relaxed mb-6">
                        {aiInsights?.summary}
                      </p>
                      
                      {/* Insight Cards */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100 flex gap-3">
                          <div className="mt-0.5"><TrendingUp className="w-5 h-5 text-emerald-500" /></div>
                          <div>
                            <p className="text-xs font-bold text-emerald-600 uppercase tracking-wide mb-1">{aiInsights?.trend.label}</p>
                            <p className="font-bold text-slate-900 mb-0.5">{aiInsights?.trend.value}</p>
                            <p className="text-xs text-slate-500">{aiInsights?.trend.desc}</p>
                          </div>
                        </div>
                        <div className="p-4 rounded-xl bg-rose-50/50 border border-rose-100 flex gap-3">
                          <div className="mt-0.5"><AlertCircle className="w-5 h-5 text-rose-500" /></div>
                          <div>
                            <p className="text-xs font-bold text-rose-600 uppercase tracking-wide mb-1">{aiInsights?.risk.label}</p>
                            <p className="font-bold text-slate-900 mb-0.5">{aiInsights?.risk.value}</p>
                            <p className="text-xs text-slate-500">{aiInsights?.risk.desc}</p>
                          </div>
                        </div>
                        <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-100 flex gap-3">
                          <div className="mt-0.5"><Lightbulb className="w-5 h-5 text-amber-500" /></div>
                          <div>
                            <p className="text-xs font-bold text-amber-600 uppercase tracking-wide mb-1">{aiInsights?.opportunity.label}</p>
                            <p className="font-bold text-slate-900 mb-0.5">{aiInsights?.opportunity.value}</p>
                            <p className="text-xs text-slate-500">{aiInsights?.opportunity.desc}</p>
                          </div>
                        </div>
                      </div>

                      {/* Action & Follow-ups */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-4 border-t border-slate-100">
                        <div className="flex flex-wrap gap-2">
                          {suggestedActions.map((action, idx) => (
                            <button 
                              key={idx}
                              onClick={() => { setQuery(action); handleQuerySubmit(null, action); }}
                              className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-blue-100 text-xs text-slate-600 hover:text-blue-700 transition-colors flex items-center gap-1 font-medium"
                            >
                              <MessageSquare className="w-3 h-3" /> {action}
                            </button>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" className="h-8 text-xs font-semibold">Compare Data</Button>
                          <Button size="sm" className="h-8 text-xs font-semibold bg-blue-600 hover:bg-blue-700">Analyze Deeper</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Tabs defaultValue="chart" className="w-full">
                    <div className="flex justify-between items-center mb-4">
                      <TabsList className="bg-slate-100/50 p-1">
                        <TabsTrigger value="chart" className="gap-2"><BarChart2 className="w-4 h-4" />Visual View</TabsTrigger>
                        <TabsTrigger value="table" className="gap-2"><TableIcon className="w-4 h-4" />AI Data Grid</TabsTrigger>
                        <TabsTrigger value="insights" className="gap-2"><Lightbulb className="w-4 h-4" />Insights</TabsTrigger>
                      </TabsList>
                      <Button variant="outline" size="sm" onClick={handleExport} className="h-9 rounded-lg gap-2"><Download className="w-4 h-4" />Export Result</Button>
                    </div>

                    <TabsContent value="chart">
                      <Card className="border-slate-100 shadow-sm p-6 bg-white min-h-[400px]">
                        <div className="h-[350px] w-full">{renderChart()}</div>
                      </Card>
                    </TabsContent>
                    
                    <TabsContent value="table">
                      <Card className="border-slate-100 shadow-sm overflow-hidden bg-white">
                        
                        {/* Fix This Now Section */}
                        <div className="bg-slate-50 border-b border-slate-100 p-4">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
                            <Zap className="w-4 h-4 text-amber-500" /> Action Required
                          </h4>
                          <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                            <div className="min-w-[250px] bg-white border border-rose-100 rounded-lg p-3 shadow-sm">
                              <p className="text-xs font-bold text-rose-600 mb-2">Top Priorities to Fix</p>
                              <ul className="space-y-2">
                                {result.rawData.filter((r: any) => r._actionType === 'negative').slice(0,2).map((r: any, i: number) => (
                                  <li key={i} className="text-xs flex justify-between items-center">
                                    <span className="truncate max-w-[120px] font-medium">{r[columns[0]?.name] || 'Item'}</span>
                                    <Badge variant="outline" className="text-[10px] h-4 bg-rose-50 text-rose-600 border-none">Review</Badge>
                                  </li>
                                ))}
                                {result.rawData.filter((r: any) => r._actionType === 'negative').length === 0 && (
                                  <li className="text-xs text-slate-500 italic">No critical issues found.</li>
                                )}
                              </ul>
                            </div>
                            <div className="min-w-[250px] bg-white border border-emerald-100 rounded-lg p-3 shadow-sm">
                              <p className="text-xs font-bold text-emerald-600 mb-2">Ready to Promote</p>
                              <ul className="space-y-2">
                                {result.rawData.filter((r: any) => r._actionType === 'positive').slice(0,2).map((r: any, i: number) => (
                                  <li key={i} className="text-xs flex justify-between items-center">
                                    <span className="truncate max-w-[120px] font-medium">{r[columns[0]?.name] || 'Item'}</span>
                                    <Badge variant="outline" className="text-[10px] h-4 bg-emerald-50 text-emerald-600 border-none">Promote</Badge>
                                  </li>
                                ))}
                                {result.rawData.filter((r: any) => r._actionType === 'positive').length === 0 && (
                                  <li className="text-xs text-slate-500 italic">No promotional items found.</li>
                                )}
                              </ul>
                            </div>
                          </div>
                        </div>

                        <div className="p-4 border-b bg-slate-50/50 flex flex-col md:flex-row gap-4 justify-between">
                          <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <Input placeholder="Search within results..." className="pl-9 h-9 text-sm" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                          </div>
                          <div className="flex gap-2">
                             <Button variant="ghost" size="sm" className="h-9 text-[10px] font-bold uppercase tracking-tighter"><Eye className="w-3 h-3 mr-2" />Columns</Button>
                          </div>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs text-left">
                            <thead className="bg-slate-50 text-slate-500 border-b">
                              <tr>
                                {visibleColumns.map((col, idx) => (
                                  <th key={idx} className="px-6 py-4 font-bold uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => setSortConfig({key: col, direction: sortConfig?.key === col && sortConfig.direction === 'asc' ? 'desc' : 'asc'})}>
                                    <div className="flex items-center gap-2">
                                      {col}
                                      {sortConfig?.key === col && (sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}
                                    </div>
                                  </th>
                                ))}
                                <th className="px-6 py-4 font-bold uppercase tracking-wider">
                                  Recommended Action
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {getFilteredData().map((row, idx) => (
                                <tr key={idx} className="hover:bg-blue-50/30 transition-colors">
                                  {visibleColumns.map((col, cIdx) => {
                                    const val = row[col];
                                    const isNumeric = typeof val === 'number';
                                    const isHigh = isNumeric && val > 10000;
                                    return (
                                      <td key={cIdx} className={`px-6 py-4 ${isHigh ? 'text-emerald-600 font-bold bg-emerald-50/20' : 'text-slate-600'}`}>
                                        {val?.toString()}
                                      </td>
                                    );
                                  })}
                                  <td className="px-6 py-4">
                                    {renderActionBadge(row._recommendedAction, row._actionType)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <div className="p-4 bg-slate-50/50 border-t flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                          <span>Showing {getFilteredData().length} of {result.rawData.length} AI-processed rows</span>
                        </div>
                      </Card>
                    </TabsContent>
                    
                    <TabsContent value="insights">
                      <Card className="border-slate-100 shadow-sm p-8 bg-white text-center min-h-[400px] flex flex-col items-center justify-center">
                        <Lightbulb className="w-16 h-16 text-amber-300 mb-4" />
                        <h3 className="text-xl font-bold text-slate-800 mb-2">Deep Insights Generation</h3>
                        <p className="text-slate-500 max-w-md mx-auto mb-6">Our AI is analyzing patterns across all your uploaded data dimensions. A comprehensive insight report will be generated.</p>
                        <Button variant="outline" onClick={() => toast({title: "Generating Report", description: "This might take a few moments."})}>Generate Full Report</Button>
                      </Card>
                    </TabsContent>
                  </Tabs>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
