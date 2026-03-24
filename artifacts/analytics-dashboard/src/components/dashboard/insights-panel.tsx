import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Loader2, TrendingUp, TrendingDown, Lightbulb, FileText, ChevronRight, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface Insights {
  keyInsights: string[];
  trends: string[];
  pros: string[];
  cons: string[];
  summary: string;
}

interface InsightsPanelProps {
  insights: Insights | null;
  isLoading: boolean;
  onGenerate: () => void;
  hasData: boolean;
}

function SectionCard({
  title,
  items,
  icon: Icon,
  colorClass,
  dotClass,
}: {
  title: string;
  items: string[];
  icon: React.FC<{ className?: string }>;
  colorClass: string;
  dotClass: string;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${colorClass}`}>
          <Icon className="w-3.5 h-3.5" />
        </div>
        <h4 className="text-sm font-semibold text-gray-800">{title}</h4>
      </div>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm text-gray-600">
            <span className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotClass}`} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function InsightsPanel({ insights, isLoading, onGenerate, hasData }: InsightsPanelProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <div
        className="flex items-center justify-between px-5 py-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50/60 transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-blue-600 rounded-lg flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-800">AI-Powered Insights</h3>
            <p className="text-xs text-gray-400">GPT analysis of your dataset</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!insights && !isLoading && hasData && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onGenerate();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-sm"
            >
              <Sparkles className="w-3 h-3" /> Generate
            </button>
          )}
          <ChevronRight
            className={cn(
              "w-4 h-4 text-gray-400 transition-transform duration-200",
              expanded && "rotate-90",
            )}
          />
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-5 space-y-4">
              {isLoading && (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full border-2 border-blue-200 animate-pulse" />
                    <Loader2 className="w-6 h-6 text-blue-600 animate-spin absolute inset-0 m-auto" />
                  </div>
                  <p className="text-sm font-medium text-gray-600">Generating AI insights...</p>
                  <p className="text-xs text-gray-400">Analyzing patterns and trends</p>
                </div>
              )}

              {!hasData && !isLoading && (
                <div className="text-center py-10">
                  <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-gray-500 font-medium">Upload a CSV file first</p>
                  <p className="text-xs text-gray-400 mt-1">AI insights will be generated from your data</p>
                </div>
              )}

              {hasData && !insights && !isLoading && (
                <div className="text-center py-10">
                  <Sparkles className="w-10 h-10 text-blue-200 mx-auto mb-3" />
                  <p className="text-sm text-gray-600 font-medium">Ready to generate insights</p>
                  <p className="text-xs text-gray-400 mt-1 mb-5">Click "Generate" to analyze your dataset</p>
                  <button
                    onClick={onGenerate}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md"
                  >
                    Generate AI Insights
                  </button>
                </div>
              )}

              {insights && !isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-4"
                >
                  {insights.summary && (
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Lightbulb className="w-4 h-4 text-blue-600" />
                        <h4 className="text-xs font-semibold text-blue-800 uppercase tracking-wide">Executive Summary</h4>
                      </div>
                      <p className="text-sm text-blue-900 leading-relaxed">{insights.summary}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {insights.keyInsights?.length > 0 && (
                      <SectionCard
                        title="Key Insights"
                        items={insights.keyInsights}
                        icon={Lightbulb}
                        colorClass="bg-amber-100 text-amber-700"
                        dotClass="bg-amber-400"
                      />
                    )}
                    {insights.trends?.length > 0 && (
                      <SectionCard
                        title="Trends"
                        items={insights.trends}
                        icon={TrendingUp}
                        colorClass="bg-blue-100 text-blue-700"
                        dotClass="bg-blue-400"
                      />
                    )}
                    {insights.pros?.length > 0 && (
                      <SectionCard
                        title="Strengths"
                        items={insights.pros}
                        icon={TrendingUp}
                        colorClass="bg-green-100 text-green-700"
                        dotClass="bg-green-400"
                      />
                    )}
                    {insights.cons?.length > 0 && (
                      <SectionCard
                        title="Risks"
                        items={insights.cons}
                        icon={AlertTriangle}
                        colorClass="bg-red-100 text-red-700"
                        dotClass="bg-red-400"
                      />
                    )}
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={onGenerate}
                      className="text-xs text-blue-500 hover:text-blue-700 flex items-center gap-1 transition-colors"
                    >
                      <Sparkles className="w-3 h-3" /> Regenerate
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
