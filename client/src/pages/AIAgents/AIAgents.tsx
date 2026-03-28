import { NLQAgent } from "./NLQAgent";
import { AIContinuousMonitoring } from "./AIContinuousMonitoring";
import { TrendAnalysisAgent } from "./TrendAnalysisAgent";
import { FinancialInsight } from "./FinancialInsight";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageSquare, Activity, ArrowRight, BrainCircuit, Zap, LineChart, DollarSign } from "lucide-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export function AIAgents() {
  const [, setLocation] = useLocation();
  
  return (
    <section className="py-24 bg-white">
      <div className="container px-4 mx-auto">
        <div className="max-w-2xl mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 mb-4">
            <BrainCircuit className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Cognitive Engine</span>
          </div>
          <h2 className="text-4xl font-bold tracking-tight text-slate-900 mb-4">
            AI Analysts
          </h2>
          <p className="text-lg text-slate-500 leading-relaxed">
            Intelligent assistants that transform raw data into actionable intelligence. Chat with your files or analyze entire datasets in seconds.
          </p>
        </div>
        
        <Tabs defaultValue="nlq" className="w-full">
          <TabsList className="w-full justify-start gap-1 bg-transparent border-b rounded-none h-auto p-0 mb-8 overflow-x-auto no-scrollbar">
            <TabsTrigger 
              value="nlq" 
              className="data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 border-b-2 border-transparent rounded-none px-6 py-4 text-sm font-semibold transition-all hover:text-slate-900"
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Natural Language Query
            </TabsTrigger>
            <TabsTrigger 
              value="monitoring" 
              className="data-[state=active]:border-emerald-600 data-[state=active]:text-emerald-600 border-b-2 border-transparent rounded-none px-6 py-4 text-sm font-semibold transition-all hover:text-slate-900"
            >
              <Activity className="w-4 h-4 mr-2" />
              AI Growth Intelligence 
            </TabsTrigger>
            <TabsTrigger 
              value="copilot" 
              className="data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 border-b-2 border-transparent rounded-none px-6 py-4 text-sm font-semibold transition-all hover:text-slate-900 bg-blue-50/50"
            >
              <Zap className="w-4 h-4 mr-2 text-blue-600" />
              AI Decision Copilot
            </TabsTrigger>
            <TabsTrigger 
              value="trend" 
              className="data-[state=active]:border-indigo-600 data-[state=active]:text-indigo-600 border-b-2 border-transparent rounded-none px-6 py-4 text-sm font-semibold transition-all hover:text-slate-900"
            >
              <LineChart className="w-4 h-4 mr-2" />
              Trend Analysis
            </TabsTrigger>
            <TabsTrigger 
              value="financial" 
              className="data-[state=active]:border-green-600 data-[state=active]:text-green-600 border-b-2 border-transparent rounded-none px-6 py-4 text-sm font-semibold transition-all hover:text-slate-900"
            >
              <DollarSign className="w-4 h-4 mr-2" />
              Financial Insight
            </TabsTrigger>
          </TabsList>

          <div className="bg-slate-50/50 rounded-[32px] border border-slate-100 min-h-[500px] shadow-sm overflow-hidden">
            <TabsContent value="nlq" className="mt-0 focus-visible:outline-none">
              <NLQAgent />
            </TabsContent>
            <TabsContent value="monitoring" className="mt-0 focus-visible:outline-none">
              <AIContinuousMonitoring />
            </TabsContent>
            <TabsContent value="trend" className="mt-0 focus-visible:outline-none">
              <TrendAnalysisAgent />
            </TabsContent>
            <TabsContent value="financial" className="mt-0 focus-visible:outline-none">
              <FinancialInsight />
            </TabsContent>
            <TabsContent value="copilot" className="mt-0 focus-visible:outline-none h-[800px]">
              <div className="w-full h-full p-0">
                <iframe src="/dashboard/ai-copilot" className="w-full h-full border-none" title="AI Copilot" />
              </div>
            </TabsContent>
          </div>
        </Tabs>

        <div className="mt-12 p-8 rounded-[32px] bg-slate-900 text-white relative overflow-hidden group border border-slate-800 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full -mr-48 -mt-48 blur-[100px]" />
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 mb-2">
                <Zap className="w-3 h-3 text-blue-400" />
                <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">Enterprise Ready</span>
              </div>
              <h3 className="text-3xl font-black tracking-tight">AI Business Copilot</h3>
              <p className="text-slate-400 max-w-xl text-lg font-medium">Transform simple analytics into a Decision Engine with our new conversational AI module.</p>
            </div>
            <Button 
              onClick={() => setLocation('/dashboard/ai-copilot')}
              className="h-16 px-10 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-lg gap-3 shadow-xl shadow-blue-500/20 active:scale-95 transition-all"
            >
              Launch Copilot
              <ArrowRight className="w-6 h-6" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
