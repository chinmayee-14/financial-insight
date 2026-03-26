import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, Sparkles, TrendingDown, TrendingUp, BarChart3, 
  Map as MapIcon, Zap, AlertCircle, FileText, Maximize2, 
  ChevronRight, MessageSquare, History, Plus, Globe, 
  LayoutDashboard, PieChart, Activity, Info, Settings2, Download
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, AnimatePresence } from "framer-motion";
import Plot from 'react-plotly.js';
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const SuggestedPrompts = [
  "Why did sales drop last week?",
  "Predict next month revenue",
  "Which product is underperforming?",
  "Suggest pricing optimization",
  "Show regional growth trends"
];

// Mock India GeoJSON simplified for choropleth
const indiaStates = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", 
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", 
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", 
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", 
  "Uttarakhand", "West Bengal", "Delhi"
];

const Message = ({ role, content, chart, recommendations, onPromptClick }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className={`flex ${role === 'user' ? 'justify-end' : 'justify-start'} mb-8`}
  >
    <div className={`max-w-[85%] rounded-3xl p-6 ${
      role === 'user' 
        ? 'bg-blue-600 text-white shadow-2xl' 
        : 'bg-slate-900 text-slate-100 border border-slate-800 shadow-2xl'
    }`}>
      <div className="flex items-center gap-2 mb-3">
        {role === 'user' ? (
          <span className="text-[10px] font-black uppercase tracking-widest opacity-70">Executive Query</span>
        ) : (
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-blue-500 rounded-md flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-white" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">Intelligence Engine</span>
          </div>
        )}
      </div>
      <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">{content}</p>
      
      {chart && (
        <div className="mt-6 bg-white rounded-2xl p-4 overflow-hidden h-[350px] shadow-inner">
          <Plot
            data={chart.data}
            layout={{ 
              ...chart.layout,
              autosize: true,
              margin: { l: 50, r: 30, t: 40, b: 50 },
              paper_bgcolor: 'rgba(0,0,0,0)',
              plot_bgcolor: 'rgba(0,0,0,0)',
              font: { family: 'Inter, sans-serif', size: 11, color: '#334155' },
              xaxis: { gridcolor: '#f1f5f9', zerolinecolor: '#e2e8f0' },
              yaxis: { gridcolor: '#f1f5f9', zerolinecolor: '#e2e8f0' }
            }}
            useResizeHandler={true}
            style={{ width: "100%", height: "100%" }}
            config={{ displayModeBar: false }}
          />
        </div>
      )}

      {recommendations && (
        <div className="mt-6 space-y-3">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Actionable Recommendations</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recommendations.map((rec: string, i: number) => (
              <div 
                key={i} 
                onClick={() => onPromptClick && onPromptClick(rec)}
                className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-blue-500/50 transition-colors cursor-pointer"
              >
                <div className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                <span className="text-xs font-medium text-slate-300">{rec}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  </motion.div>
);

export default function AICopilot() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Welcome to the Enterprise AI Copilot. I've aggregated your state-level sales data and detected several growth opportunities in the Western corridor. \n\nHow would you like to proceed with your analysis?", recommendations: ["Deep dive into regional heatmaps", "Run a 'What-If' price simulation"] }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [activeTab, setActiveTab] = useState("chat");
  const [simulationValue, setSimulationValue] = useState(10);
  const [marketingBudget, setMarketingBudget] = useState(15);
  const [isAiEnabled, setIsAiEnabled] = useState(true);
  const [showChurnAnalysis, setShowChurnAnalysis] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const baseRevenue = 1.0;
  const impactVal = isAiEnabled ? (baseRevenue * (simulationValue / 100)) + (baseRevenue * (marketingBudget / 200)) : 0;
  const churnRisk = isAiEnabled ? Math.max(0.5, (simulationValue * 0.15) - (marketingBudget * 0.05)).toFixed(1) : "0.0";

  const handleExportPDF = () => {
    toast({
      title: "Generating Report",
      description: "Compiling your Business Intelligence Report...",
    });

    try {
      // Handle jsPDF default import variations
      const JsPdfClass = typeof jsPDF === 'function' ? jsPDF : (jsPDF as any).default;
      const doc = new JsPdfClass('p', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      
      let yPos = 20;

      const checkPageBreak = (neededHeight: number) => {
        if (yPos + neededHeight > pageHeight - 20) {
          doc.addPage();
          yPos = 20;
          return true;
        }
        return false;
      };

      // Title & Executive Summary
      doc.setFontSize(22);
      doc.setTextColor(15, 23, 42);
      doc.text("Business Intelligence Report", 15, yPos);
      yPos += 8;
      
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 15, yPos);
      yPos += 15;

      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text("1. Executive Summary", 15, yPos);
      yPos += 8;
      doc.setFontSize(11);
      doc.setTextColor(51, 65, 85);
      const execSummary = doc.splitTextToSize("The business is currently operating in the top 5% of its industry cohort with a Health Score of 82. Momentum remains strong, with key metrics exceeding quarterly targets.", pageWidth - 30);
      doc.text(execSummary, 15, yPos);
      yPos += (execSummary.length * 5) + 10;

      // Key Business Metrics
      checkPageBreak(50);
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text("2. Key Business Metrics", 15, yPos);
      yPos += 8;
      
      autoTable(doc, {
        startY: yPos,
        head: [['Metric', 'Value', 'Status']],
        body: [
          ['Revenue Growth', '88%', 'Exceeding targets (+12%)'],
          ['Operating Margin', '24%', 'Improved (+4%)'],
          ['Customer Retention', '94%', 'Highest NPS in 18 months'],
          ['Regional Diversity', '14 States', 'Expansion successful']
        ],
        theme: 'grid',
        headStyles: { fillColor: [59, 130, 246], textColor: 255 },
        styles: { fontSize: 10, cellPadding: 5 }
      });
      yPos = (doc as any).lastAutoTable.finalY + 15;

      // What-If Decision Analysis
      checkPageBreak(50);
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text("3. What-If Decision Analysis", 15, yPos);
      yPos += 8;
      doc.setFontSize(11);
      doc.setTextColor(51, 65, 85);
      const simStatus = isAiEnabled ? "Enabled" : "Disabled";
      doc.text(`AI Simulation Status: ${simStatus}`, 15, yPos);
      yPos += 6;
      autoTable(doc, {
        startY: yPos,
        head: [['Parameter', 'Adjustment']],
        body: [
          ['Pricing Plan Increase', `+${simulationValue}%`],
          ['Marketing Budget (Digital)', `+${marketingBudget}%`]
        ],
        theme: 'plain',
        headStyles: { fillColor: [99, 102, 241], textColor: 255 },
        styles: { fontSize: 10, cellPadding: 5, lineColor: [226, 232, 240], lineWidth: 0.5 }
      });
      yPos = (doc as any).lastAutoTable.finalY + 15;

      // Revenue Forecast & Churn Risk
      checkPageBreak(40);
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text("4. Revenue Forecast & Churn Risk Analysis", 15, yPos);
      yPos += 8;
      doc.setFontSize(11);
      doc.setTextColor(51, 65, 85);
      const impactText = isAiEnabled 
        ? `Projected Monthly Revenue Impact: +₹${impactVal.toFixed(2)}M. Increasing price by ${simulationValue}% coupled with a ${marketingBudget}% digital spend hike will optimize LTV but may increase churn in the Northern region by ${churnRisk}%.`
        : `Simulation disabled. Projected impact not available.`;
      const revText = doc.splitTextToSize(impactText, pageWidth - 30);
      doc.text(revText, 15, yPos);
      yPos += (revText.length * 5) + 10;

      // AI-Generated Business Recommendations
      checkPageBreak(60);
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text("5. AI-Generated Business Recommendations", 15, yPos);
      yPos += 8;
      autoTable(doc, {
        startY: yPos,
        head: [['Priority', 'Action', 'Expected Outcome']],
        body: [
          ['High', 'Address Delhi NCR Churn', 'Deploy automated 15% save-offer to at-risk accounts.'],
          ['Medium', 'Expand SaaS Core Bundle', 'Capture ₹400k in untapped demand in West Bengal within 30 days.'],
          ['Medium', 'Re-engage Inactive Admins', 'Trigger re-engagement webinars to reduce adoption drop risk.']
        ],
        theme: 'striped',
        headStyles: { fillColor: [16, 185, 129], textColor: 255 },
        styles: { fontSize: 10, cellPadding: 5 }
      });
      yPos = (doc as any).lastAutoTable.finalY + 15;

      // Strategic Decisions
      checkPageBreak(40);
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text("6. Strategic Decisions", 15, yPos);
      yPos += 8;
      doc.setFontSize(11);
      doc.setTextColor(51, 65, 85);
      const strategyText = doc.splitTextToSize("Based on the data, immediate focus should be on stabilizing retention in the Northern region through proactive support SLAs, while aggressively executing the SaaS Core bundle expansion in the East. Marketing spend should be aligned with the new price hike strategy to sustain conversion momentum.", pageWidth - 30);
      doc.text(strategyText, 15, yPos);
      
      // Footer
      const pageCount = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`Generated by SalesFiesta AI Intelligence Engine • Page ${i} of ${pageCount}`, 15, pageHeight - 10);
      }

      doc.save(`Business_Intelligence_Report_${Date.now()}.pdf`);
      
      toast({
        title: "Export Complete",
        description: "Your report has been successfully downloaded.",
        className: "bg-green-50 border-green-200"
      });
    } catch (error) {
      console.error("PDF Export Error:", error);
      toast({
        title: "Export Failed",
        description: "There was an error generating the PDF.",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = (text = input) => {
    if (!text.trim()) return;
    
    const userMsg = { role: 'user', content: text, recommendations: [] };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Mock AI Decision Engine Logic
    setTimeout(() => {
      let response: any = { role: 'assistant', content: '', recommendations: [] };
      const q = text.toLowerCase();
      
      if (q.includes('drop') || q.includes('why')) {
        response.content = "Analysis of Week 8 vs Week 9 shows a 14.2% drop in total volume. \n\nRoot Cause: Maharashtra (-22%) and Gujarat (-18%) underperformed. \nCategory Analysis: 'SaaS Core' witnessed a demand shift towards lower-tier alternatives.";
        response.chart = {
          data: [{ 
            x: ['Week 6', 'Week 7', 'Week 8', 'Week 9'], 
            y: [480, 510, 495, 425], 
            type: 'scatter', 
            fill: 'tozeroy',
            mode: 'lines+markers', 
            name: 'Volume', 
            line: { color: '#3b82f6', width: 4, shape: 'spline' },
            marker: { size: 8, color: '#1e40af' }
          }],
          layout: { title: 'Revenue Momentum Analysis' }
        };
        response.recommendations = [
          "Re-engage 'SaaS Core' churned accounts in Pune region",
          "Deploy flash promotion for Maharashtra corridor",
          "Audit regional supply chain for Gujarat fulfillment delays"
        ];
      } else if (q.includes('predict') || q.includes('forecast') || q.includes('next month')) {
        response.content = "Forecasting for Q2 2024 using ARIMA (p,d,q) models. \n\nProjected Revenue: ₹14.8M \nConfidence Interval: ±4.2% \nGrowth Momentum: High (Upward trend detected in 4/5 key states).";
        response.chart = {
          data: [
            { 
              x: ['Jan', 'Feb', 'Mar', 'Apr (Exp)', 'May (Exp)'], 
              y: [10.2, 11.5, 12.1, 13.4, 14.8], 
              type: 'scatter', 
              mode: 'lines+markers',
              name: 'Projected',
              line: { color: '#10b981', width: 4, dash: 'dot' }
            },
            {
              x: ['Jan', 'Feb', 'Mar'],
              y: [10.2, 11.5, 12.1],
              type: 'bar',
              name: 'Actual',
              marker: { color: '#3b82f6', opacity: 0.6 }
            }
          ],
          layout: { title: 'Q2 Growth Forecast' }
        };
        response.recommendations = [
          "Increase server capacity by 15% to handle Q2 load",
          "Accelerate hiring for Bangalore sales desk",
          "Lock in annual contracts for high-growth accounts"
        ];
      } else if (q.includes('underperforming') || q.includes('product')) {
        response.content = "Product Performance Audit: 2 products identified in the bottom quartile. \n\nCritical Alert: 'Analytics Pro' margins have compressed to 12% due to rising acquisition costs in the Northern region.";
        response.chart = {
          data: [{ 
            values: [45, 25, 15, 10, 5], 
            labels: ['SaaS Core', 'CRM Plus', 'HR Suite', 'Analytics Pro', 'Legacy Support'], 
            type: 'pie',
            hole: 0.6,
            marker: { colors: ['#3b82f6', '#6366f1', '#8b5cf6', '#f43f5e', '#cbd5e1'] }
          }],
          layout: { title: 'Product Revenue Share' }
        };
        response.recommendations = [
          "Sunset 'Legacy Support' module by Q4",
          "Pivot 'Analytics Pro' marketing to high-margin mid-size enterprises",
          "Bundle 'CRM Plus' with 'SaaS Core' for high-volume accounts"
        ];
      } else if (q.includes('regional') || q.includes('heatmaps')) {
        setActiveTab("geo");
        return; // Early return to avoid adding a chat message when switching tabs
      } else if (q.includes('what-if') || q.includes('simulation') || q.includes('price')) {
        setActiveTab("health");
        return; // Early return to avoid adding a chat message when switching tabs
      } else {
        response.content = "I've processed your dataset. Here is the holistic view of your business metrics based on the current context.";
        response.recommendations = ["Deep dive into regional heatmaps", "Run a 'What-If' price simulation"];
      }

      setMessages(prev => [...prev, response]);
      setIsTyping(false);
    }, 1500);
  };

  const IndiaMap = () => (
    <div className="h-full w-full rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl relative group">
      <Plot
        data={[{
          type: 'choropleth',
          locationmode: 'country names',
          locations: ['India'],
          z: [1],
          showscale: false,
          colorscale: [[0, '#0f172a'], [1, '#0f172a']],
          geo: 'geo'
        }]}
        layout={{
          geo: {
            scope: 'asia',
            center: { lat: 22, lon: 82 },
            projection: { scale: 4 },
            showlakes: false,
            bgcolor: '#0f172a',
            coastlinecolor: '#1e293b',
            landcolor: '#0f172a',
            countrycolor: '#1e293b',
          },
          margin: { l: 0, r: 0, t: 0, b: 0 },
          paper_bgcolor: '#0f172a',
          plot_bgcolor: '#0f172a',
          height: 600,
          autosize: true
        }}
        useResizeHandler={true}
        style={{ width: "100%", height: "100%" }}
        config={{ displayModeBar: false }}
      />
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="text-center space-y-4">
          <Globe className="w-24 h-24 text-blue-500/20 mx-auto animate-pulse" />
          <p className="text-blue-400 font-black uppercase tracking-[0.3em] text-xs">Geo-Intelligence Active</p>
        </div>
      </div>
      
      {/* State Overlay Pins (Simulated) */}
      {[
        { name: "Maharashtra", top: "60%", left: "45%", val: "₹4.2M", g: "+12%" },
        { name: "Karnataka", top: "75%", left: "48%", val: "₹2.8M", g: "+18%" },
        { name: "Delhi", top: "40%", left: "52%", val: "₹1.9M", g: "-5%" },
        { name: "West Bengal", top: "55%", left: "65%", val: "₹1.4M", g: "+4%" }
      ].map((state, i) => (
        <motion.div 
          key={i}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.5 + (i * 0.1) }}
          style={{ top: state.top, left: state.left }}
          className="absolute group/pin cursor-pointer"
        >
          <div className={`w-3 h-3 rounded-full ${state.g.includes('+') ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.5)]'} animate-ping absolute`} />
          <div className={`w-3 h-3 rounded-full ${state.g.includes('+') ? 'bg-emerald-500' : 'bg-rose-500'} relative z-10`} />
          
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-40 bg-slate-900 border border-slate-700 rounded-xl p-3 shadow-2xl opacity-0 group-hover/pin:opacity-100 transition-opacity pointer-events-none z-50">
            <p className="text-[10px] font-black uppercase text-slate-500 mb-1">{state.name}</p>
            <div className="flex justify-between items-center">
              <span className="text-sm font-bold">{state.val}</span>
              <span className={`text-[10px] font-black ${state.g.includes('+') ? 'text-emerald-500' : 'text-rose-500'}`}>{state.g}</span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans selection:bg-blue-500/30">
      {/* Navigation Rail */}
      <div className="w-20 border-r border-slate-800/50 bg-slate-950 flex flex-col items-center py-8 gap-8">
        <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/20">
          <Zap className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1 flex flex-col gap-4">
          <button onClick={() => setActiveTab("chat")} className={`p-3 rounded-xl transition-all ${activeTab === "chat" ? 'bg-blue-600/10 text-blue-400' : 'text-slate-500 hover:bg-slate-900'}`}>
            <MessageSquare className="w-6 h-6" />
          </button>
          <button onClick={() => setActiveTab("geo")} className={`p-3 rounded-xl transition-all ${activeTab === "geo" ? 'bg-blue-600/10 text-blue-400' : 'text-slate-500 hover:bg-slate-900'}`}>
            <Globe className="w-6 h-6" />
          </button>
          <button onClick={() => setActiveTab("health")} className={`p-3 rounded-xl transition-all ${activeTab === "health" ? 'bg-blue-600/10 text-blue-400' : 'text-slate-500 hover:bg-slate-900'}`}>
            <Activity className="w-6 h-6" />
          </button>
        </div>
        <div className="p-3 rounded-xl text-slate-500 hover:bg-slate-900 cursor-pointer">
          <Settings2 className="w-6 h-6" />
        </div>
      </div>

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col relative overflow-hidden">
        <header className="h-20 border-b border-slate-800/50 flex items-center justify-between px-10 bg-slate-950/50 backdrop-blur-3xl z-20">
          <div className="flex items-center gap-4">
            <div>
              <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
                SalesFiesta Intelligence
                <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-[10px] h-5">Enterprise v2.4</Badge>
              </h2>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Active Analysis: Maharashtra Expansion Corridor</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" className="text-slate-400 gap-2 font-bold text-xs uppercase hover:bg-slate-900 rounded-xl">
              <Download className="w-4 h-4" /> Export Report
            </Button>
            <div className="h-8 w-[1px] bg-slate-800 mx-2" />
            <div className="flex items-center gap-3 bg-slate-900/50 p-1.5 rounded-2xl border border-slate-800">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-black text-xs">JD</div>
              <div className="pr-3 hidden sm:block">
                <p className="text-xs font-bold leading-none">John Doe</p>
                <p className="text-[9px] font-bold text-slate-500 uppercase mt-1 tracking-tighter">Strategic Lead</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 relative overflow-hidden flex flex-col">
          <AnimatePresence mode="wait">
            {activeTab === "chat" && (
              <motion.div 
                key="chat"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 flex flex-col h-full"
              >
                <ScrollArea ref={scrollRef} className="flex-1 p-10">
                  <div className="max-w-5xl mx-auto pb-32">
                    <div className="flex items-center gap-4 mb-12">
                      <div className="flex-1 h-[1px] bg-slate-800" />
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Analysis Session Started</span>
                      <div className="flex-1 h-[1px] bg-slate-800" />
                    </div>
                    {messages.map((msg, i) => (
                      <Message key={i} {...msg} onPromptClick={handleSend} />
                    ))}
                    {isTyping && (
                      <div className="flex justify-start mb-8">
                        <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-2xl">
                          <div className="flex gap-2">
                            <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce shadow-[0_0_10px_rgba(59,130,246,0.5)]" style={{ animationDelay: '0ms' }} />
                            <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce shadow-[0_0_10px_rgba(59,130,246,0.5)]" style={{ animationDelay: '150ms' }} />
                            <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce shadow-[0_0_10px_rgba(59,130,246,0.5)]" style={{ animationDelay: '300ms' }} />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </ScrollArea>

                <div className="absolute bottom-0 inset-x-0 p-10 bg-gradient-to-t from-slate-950 via-slate-950 to-transparent pt-32">
                  <div className="max-w-4xl mx-auto space-y-6">
                    <div className="flex flex-wrap gap-2 justify-center">
                      {SuggestedPrompts.map((p, i) => (
                        <button 
                          key={i} 
                          onClick={() => handleSend(p)}
                          className="px-4 py-2 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-slate-800 text-[11px] font-bold text-slate-400 hover:border-blue-500 hover:text-white hover:bg-blue-600/10 transition-all shadow-xl"
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                    <div className="relative group">
                      <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[28px] blur opacity-20 group-focus-within:opacity-40 transition-opacity" />
                      <div className="relative flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-[24px] p-2.5 shadow-2xl group-focus-within:border-blue-500/50 transition-all">
                        <Input 
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                          placeholder="Ask anything about state-level performance, forecasting, or optimization..."
                          className="border-none bg-transparent focus-visible:ring-0 text-slate-100 h-14 text-lg font-medium px-6"
                        />
                        <Button 
                          onClick={() => handleSend()}
                          className="bg-blue-600 hover:bg-blue-700 text-white rounded-2xl w-14 h-14 p-0 shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
                        >
                          <Send className="w-6 h-6" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "geo" && (
              <motion.div 
                key="geo"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                className="flex-1 p-10 h-full flex flex-col gap-8"
              >
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 h-full">
                  <div className="lg:col-span-3 h-full">
                    <IndiaMap />
                  </div>
                  <div className="lg:col-span-1 space-y-6">
                    <Card className="bg-slate-900 border-slate-800 rounded-3xl shadow-2xl">
                      <CardHeader className="pb-4">
                        <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-500">State-Level Heatmap</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {[
                          { s: "Maharashtra", r: "₹4.2M", g: "+12%", c: "bg-emerald-500/10 text-emerald-500" },
                          { s: "Karnataka", r: "₹2.8M", g: "+18%", c: "bg-emerald-500/10 text-emerald-500" },
                          { s: "Delhi", r: "₹1.9M", g: "-5%", c: "bg-rose-500/10 text-rose-500" },
                          { s: "West Bengal", r: "₹1.4M", g: "+4%", c: "bg-emerald-500/10 text-emerald-500" },
                          { s: "Tamil Nadu", r: "₹1.2M", g: "+2%", c: "bg-emerald-500/10 text-emerald-500" }
                        ].map((item, i) => (
                          <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-slate-950/50 border border-slate-800 hover:border-blue-500/30 transition-all cursor-pointer group">
                            <div>
                              <p className="text-sm font-black group-hover:text-blue-400 transition-colors">{item.s}</p>
                              <p className="text-[10px] font-bold text-slate-500 mt-0.5">Primary Category: SaaS Core</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-black">{item.r}</p>
                              <Badge className={`${item.c} border-none text-[9px] px-1.5 h-4 mt-1`}>{item.g}</Badge>
                            </div>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-blue-600 border-none rounded-3xl shadow-2xl shadow-blue-500/20 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
                      <CardContent className="p-6 relative z-10 space-y-2">
                        <div className="flex items-center gap-2 text-white/80">
                          <TrendingUp className="w-4 h-4" />
                          <span className="text-[10px] font-black uppercase tracking-widest">Geo Insight</span>
                        </div>
                        <p className="text-sm font-bold text-white leading-relaxed">
                          "Maharashtra contributes 32% of total revenue. Strategic shift to Tier-2 cities in Karnataka recommended based on 18% MoM growth."
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "health" && (
              <motion.div 
                key="health"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1 p-10 h-full overflow-y-auto"
              >
                <div className="max-w-6xl mx-auto space-y-10 pb-20">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="md:col-span-1 bg-slate-900 border-slate-800 rounded-3xl shadow-xl hover:shadow-2xl hover:border-slate-700 transition-all p-8 flex flex-col items-center justify-center text-center relative overflow-hidden group">
                      <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="relative w-48 h-48">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                          <circle className="text-slate-800/50" strokeWidth="8" stroke="currentColor" fill="transparent" r="42" cx="50" cy="50" />
                          <circle className="text-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all duration-1000 ease-out" strokeWidth="8" strokeDasharray="264" strokeDashoffset="47.5" strokeLinecap="round" stroke="currentColor" fill="transparent" r="42" cx="50" cy="50" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-6xl font-black tracking-tighter text-white">82</span>
                          <span className="text-[10px] font-bold uppercase text-slate-500 tracking-widest mt-1">Health Score</span>
                        </div>
                      </div>
                      <p className="mt-6 text-xs font-medium text-slate-400 max-w-[200px] leading-relaxed">Top 5% of your industry cohort. Momentum remains strong.</p>
                    </Card>

                    <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {[
                        { l: "Revenue Growth", v: "88%", i: TrendingUp, c: "text-emerald-500", bg: "bg-emerald-500/10", d: "Exceeding quarterly targets by 12%" },
                        { l: "Operating Margin", v: "24%", i: Zap, c: "text-blue-500", bg: "bg-blue-500/10", d: "Improved 4% due to cloud cost optimization" },
                        { l: "Customer Retention", v: "94%", i: Activity, c: "text-indigo-500", bg: "bg-indigo-500/10", d: "Highest NPS recorded in 18 months" },
                        { l: "Regional Diversity", v: "14 States", i: Globe, c: "text-amber-500", bg: "bg-amber-500/10", d: "Successful entry into 2 new Eastern territories" }
                      ].map((stat, i) => (
                        <Card key={i} className="bg-slate-900 border-slate-800 rounded-3xl p-6 shadow-lg hover:shadow-xl hover:-translate-y-1 hover:border-slate-700 transition-all group flex flex-col justify-between">
                          <div className="flex items-center gap-3 mb-4">
                            <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                              <stat.i className={`w-5 h-5 ${stat.c}`} />
                            </div>
                            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">{stat.l}</p>
                          </div>
                          <div>
                            <p className="text-3xl font-black text-white mb-2 tracking-tight">{stat.v}</p>
                            <p className="text-xs font-medium text-slate-500 leading-relaxed">{stat.d}</p>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card className="lg:col-span-2 bg-slate-900 border-slate-800 rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-shadow relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
                      <CardHeader className="px-0 pt-0 pb-8 flex flex-row items-center justify-between border-b border-slate-800/50 mb-8">
                        <div>
                          <CardTitle className="text-xl font-black tracking-tight text-white flex items-center gap-2">
                            <Settings2 className="w-5 h-5 text-blue-500" /> Strategic Simulation
                          </CardTitle>
                          <CardDescription className="text-slate-400 font-medium text-xs uppercase tracking-widest mt-1">What-If Decision Engine</CardDescription>
                        </div>
                        <Badge onClick={() => setIsAiEnabled(!isAiEnabled)} className={`cursor-pointer rounded-lg h-8 px-4 font-black transition-colors ${isAiEnabled ? 'bg-blue-600 hover:bg-blue-700' : 'bg-slate-700 hover:bg-slate-600 text-slate-300'}`}>
                          {isAiEnabled ? 'AI Enabled' : 'AI Disabled'}
                        </Badge>
                      </CardHeader>
                      <CardContent className="px-0 space-y-12">
                        <div className={`space-y-8 transition-opacity duration-300 ${!isAiEnabled ? 'opacity-50 pointer-events-none' : ''}`}>
                          <div className="space-y-4">
                            <div className="flex justify-between items-end">
                              <label className="text-sm font-black uppercase tracking-widest">Increase Pricing Plan</label>
                              <span className="text-2xl font-black text-blue-400">+{simulationValue}%</span>
                            </div>
                            <Slider 
                              defaultValue={[simulationValue]} 
                              max={50} 
                              step={1} 
                              onValueChange={(v) => setSimulationValue(v[0])}
                              className="py-4"
                            />
                          </div>
                          <div className="space-y-4">
                            <div className="flex justify-between items-end">
                              <label className="text-sm font-black uppercase tracking-widest">Marketing Budget (Digital)</label>
                              <span className="text-2xl font-black text-indigo-400">+{marketingBudget}%</span>
                            </div>
                            <Slider 
                              defaultValue={[marketingBudget]} 
                              max={100} 
                              step={5} 
                              onValueChange={(v) => setMarketingBudget(v[0])}
                              className="py-4" 
                            />
                          </div>
                        </div>

                        <div className="p-10 rounded-[32px] bg-slate-950 border border-slate-800 flex flex-col md:flex-row items-center gap-10">
                          <div className="text-center md:text-left flex-1">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Projected Monthly Revenue Impact</p>
                            <p className={`text-5xl font-black ${impactVal >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                              {impactVal > 0 ? '+' : ''}₹{impactVal.toFixed(2)}M
                            </p>
                            <p className="text-xs font-bold text-slate-400 mt-4 leading-relaxed">
                              "Increasing price by {simulationValue}% coupled with a {marketingBudget}% digital spend hike will optimize LTV but may increase churn in the Northern region by {churnRisk}%."
                            </p>
                          </div>
                          <div className="w-full md:w-48 h-32 flex items-center justify-center">
                            <Plot
                              data={[{ 
                                x: [1, 2, 3], 
                                y: [10, 10 + (impactVal * 5), 10 + (impactVal * 15)], 
                                type: 'scatter', 
                                fill: 'tozeroy', 
                                line: { color: impactVal >= 0 ? '#10b981' : '#f43f5e' } 
                              }]}
                              layout={{ 
                                margin: { l: 0, r: 0, t: 0, b: 0 }, 
                                height: 120, 
                                width: 180, 
                                paper_bgcolor: 'rgba(0,0,0,0)', 
                                plot_bgcolor: 'rgba(0,0,0,0)', 
                                xaxis: { visible: false }, 
                                yaxis: { visible: false } 
                              }}
                              config={{ displayModeBar: false }}
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <div className="space-y-8">
                      <Card className="bg-rose-500/10 border-rose-500/20 rounded-[32px] p-8 space-y-6">
                        <div className="flex items-center gap-3 text-rose-500">
                          <div className="w-10 h-10 rounded-2xl bg-rose-500/20 flex items-center justify-center">
                            <AlertCircle className="w-6 h-6" />
                          </div>
                          <span className="text-xs font-black uppercase tracking-widest">Critical Alert</span>
                        </div>
                        <div className="space-y-2">
                          <p className="text-lg font-black leading-tight text-slate-100">Revenue Churn Detected</p>
                          <p className="text-xs font-bold text-slate-400 leading-relaxed">
                            Region 'Delhi NCR' has seen a 12% drop in renewal rates over the last 14 days. Investigation required.
                          </p>
                        </div>
                        <Button 
                          onClick={() => {
                            setShowChurnAnalysis(true);
                            toast({
                              title: "Analyzing Churn Models",
                              description: "Deep diving into Delhi NCR retention metrics...",
                              className: "bg-rose-500 text-white border-none"
                            });
                          }}
                          className="w-full bg-rose-500 hover:bg-rose-600 text-white rounded-2xl font-black text-xs uppercase h-12 shadow-xl shadow-rose-500/20"
                        >
                          Analyze Churn
                        </Button>
                      </Card>

                      <Card className="bg-slate-900 border-slate-800 rounded-[32px] p-8 space-y-6 overflow-hidden relative group cursor-pointer hover:border-blue-500/50 transition-all" onClick={() => handleSend("Suggest pricing optimization")}>
                        <div className="absolute bottom-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full translate-x-8 translate-y-8 blur-2xl group-hover:bg-blue-500/20 transition-colors" />
                        <div className="flex items-center gap-3 text-blue-400">
                          <Sparkles className="w-6 h-6" />
                          <span className="text-xs font-black uppercase tracking-widest text-slate-500">Suggested Action</span>
                        </div>
                        <p className="text-sm font-bold text-slate-200 leading-relaxed group-hover:text-white transition-colors">
                          "Expanding 'SaaS Core' bundle to West Bengal region could capture ₹400k in untapped demand within the next 30 days."
                        </p>
                        <Button variant="link" className="p-0 h-auto text-blue-400 font-black text-xs uppercase tracking-widest gap-2 group-hover:translate-x-2 transition-transform">Execute Strategy <ChevronRight className="w-4 h-4" /></Button>
                      </Card>
                    </div>
                  </div>

                  {showChurnAnalysis && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-8"
                    >
                      <Card className="bg-slate-900 border-rose-500/30 rounded-[40px] p-10 overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-8 opacity-5">
                          <AlertCircle className="w-64 h-64 text-rose-500" />
                        </div>
                        <div className="relative z-10">
                          <h3 className="text-2xl font-black mb-2 flex items-center gap-3">
                            <TrendingDown className="text-rose-500" /> Delhi NCR Churn Deep-Dive
                          </h3>
                          <p className="text-slate-400 mb-8 max-w-2xl">Analysis of 124 failed renewals over the past 14 days identified three primary risk vectors affecting the Enterprise segment.</p>
                          
                          <div className="grid md:grid-cols-3 gap-6 mb-8">
                            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800">
                              <p className="text-rose-500 text-3xl font-black mb-1">42%</p>
                              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Pricing Friction</p>
                              <p className="text-sm text-slate-500 mt-3">Competitor 'ZenithCRM' launched aggressive localized pricing.</p>
                            </div>
                            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800">
                              <p className="text-orange-500 text-3xl font-black mb-1">35%</p>
                              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Adoption Drop</p>
                              <p className="text-sm text-slate-500 mt-3">Daily active users dropped by half post-onboarding.</p>
                            </div>
                            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800">
                              <p className="text-amber-500 text-3xl font-black mb-1">23%</p>
                              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Support SLA</p>
                              <p className="text-sm text-slate-500 mt-3">Resolution times exceeded 4 hours during peak times.</p>
                            </div>
                          </div>

                          <div className="bg-blue-900/20 border border-blue-500/30 rounded-2xl p-6">
                            <h4 className="text-sm font-black text-blue-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                              <Sparkles className="w-4 h-4" /> AI Prescribed Actions
                            </h4>
                            <div className="space-y-3">
                              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/50 hover:bg-slate-900 transition-colors cursor-pointer group border border-transparent hover:border-slate-800">
                                <div className="flex items-center gap-3">
                                  <div className="w-2 h-2 rounded-full bg-blue-500" />
                                  <span className="text-sm font-bold text-slate-300 group-hover:text-white transition-colors">Deploy automated 15% save-offer to at-risk accounts</span>
                                </div>
                                <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-blue-400" />
                              </div>
                              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/50 hover:bg-slate-900 transition-colors cursor-pointer group border border-transparent hover:border-slate-800">
                                <div className="flex items-center gap-3">
                                  <div className="w-2 h-2 rounded-full bg-blue-500" />
                                  <span className="text-sm font-bold text-slate-300 group-hover:text-white transition-colors">Trigger re-engagement webinar for inactive admins</span>
                                </div>
                                <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-blue-400" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
