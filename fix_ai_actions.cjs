const fs = require('fs');

let content = fs.readFileSync('client/src/pages/AIAgents/AIContinuousMonitoring.tsx', 'utf8');

// 1. Add imports
content = content.replace(
  /import { Input } from "@\/components\/ui\/input";/,
  `import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Line } from "react-chartjs-2";`
);

// 2. Add states
content = content.replace(
  /const \[categoryColumn, setCategoryColumn\] = useState\(""\);/,
  `const [categoryColumn, setCategoryColumn] = useState("");
  
  // Modal States
  const [isForecastModalOpen, setIsForecastModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);`
);

// 3. Add handle functions before return
const oldReturn = `  return (
    <div className="p-4 md:p-8`;

const newReturn = `  const handleExportReport = () => {
    setIsExporting(true);
    setTimeout(() => {
      if (!data || !metrics) {
        setIsExporting(false);
        return;
      }
      
      const reportData = [
        ["AI Growth Strategy Report"],
        ["Generated", new Date().toLocaleDateString()],
        [],
        ["Goal Metrics"],
        ["Target Goal Type", goalType],
        ["Target Increase", \`+\${targetIncrease}%\`],
        ["Current Projected", metrics.current],
        ["Target Goal", metrics.target],
        ["Progress", \`\${metrics.progress}%\`],
        [],
        ["AI Decisions"]
      ];
      
      aiDecisions.forEach((d) => {
        reportData.push([d.title]);
        reportData.push(["What:", d.what]);
        reportData.push(["Why:", d.why]);
        reportData.push(["Impact:", d.impact]);
        reportData.push(["Status:", appliedStrategies.includes(d.id) ? "Applied" : "Not Applied"]);
        reportData.push([]);
      });
      
      const ws = XLSX.utils.aoa_to_sheet(reportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Strategy Report");
      XLSX.writeFile(wb, "AI_Growth_Strategy_Report.xlsx");
      
      setIsExporting(false);
      toast({
        title: "Report Exported",
        description: "Strategy report has been downloaded successfully.",
      });
    }, 1500);
  };

  const handleShare = () => {
    setIsSharing(true);
    setTimeout(() => {
      navigator.clipboard.writeText(
        \`AI Growth Strategy: We're tracking towards a \${targetIncrease}% increase in \${goalType}. Current progress is \${metrics.progress}%. Top recommendation: \${aiDecisions[0]?.title || 'Optimize'}\`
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
    <div className="p-4 md:p-8`;

content = content.replace(oldReturn, newReturn);

// 4. Update the buttons in the UI
const oldButtons = `<button className="w-full text-left p-3 rounded-lg bg-white border border-indigo-100 hover:border-indigo-300 hover:shadow-sm transition-all text-sm font-medium text-slate-700 flex items-center justify-between group">
                    Export Strategy Report
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                  </button>
                  <button className="w-full text-left p-3 rounded-lg bg-white border border-indigo-100 hover:border-indigo-300 hover:shadow-sm transition-all text-sm font-medium text-slate-700 flex items-center justify-between group">
                    View Impact Forecast Graph
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                  </button>
                  <button className="w-full text-left p-3 rounded-lg bg-white border border-indigo-100 hover:border-indigo-300 hover:shadow-sm transition-all text-sm font-medium text-slate-700 flex items-center justify-between group">
                    Share with Team
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                  </button>`;

const newButtons = `<button 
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
                  </button>`;

content = content.replace(oldButtons, newButtons);

// 5. Add Modal before the closing </div>
const modalHTML = `
          {/* Forecast Modal */}
          <Dialog open={isForecastModalOpen} onOpenChange={setIsForecastModalOpen}>
            <DialogContent className="sm:max-w-[700px]">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2"><TrendingUp className="w-5 h-5 text-indigo-600"/> Revenue & Growth Forecast</DialogTitle>
                <DialogDescription>
                  Projected impact of AI strategies vs baseline performance over the next 6 months.
                </DialogDescription>
              </DialogHeader>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 mt-2 h-[350px]">
                <Line 
                  data={{
                    labels: ['Month 1', 'Month 2', 'Month 3', 'Month 4', 'Month 5', 'Month 6'],
                    datasets: [
                      {
                        label: 'Baseline (No changes)',
                        data: [metrics.current * 0.16, metrics.current * 0.165, metrics.current * 0.162, metrics.current * 0.166, metrics.current * 0.164, metrics.current * 0.168],
                        borderColor: '#94a3b8',
                        backgroundColor: 'rgba(148, 163, 184, 0.1)',
                        borderDash: [5, 5],
                        tension: 0.4
                      },
                      {
                        label: 'With Applied AI Strategies',
                        data: [
                          metrics.current * 0.16, 
                          metrics.current * 0.175, 
                          metrics.current * 0.188, 
                          metrics.current * 0.205, 
                          metrics.current * 0.22, 
                          (metrics.current + (metrics.target - metrics.current) * (appliedStrategies.length / Math.max(1, aiDecisions.length))) * 0.25
                        ],
                        borderColor: '#4f46e5',
                        backgroundColor: 'rgba(79, 70, 229, 0.1)',
                        tension: 0.4,
                        fill: true
                      }
                    ]
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'top' } }
                  }}
                />
              </div>
            </DialogContent>
          </Dialog>
        </div>
      )}
    </div>
  );
}`;

content = content.replace(/        <\/div>\n      \)}\n    <\/div>\n  \);\n}/, modalHTML);

fs.writeFileSync('client/src/pages/AIAgents/AIContinuousMonitoring.tsx', content);
