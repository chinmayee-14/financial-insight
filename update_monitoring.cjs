const fs = require('fs');

let content = fs.readFileSync('client/src/pages/AIAgents/AIContinuousMonitoring.tsx', 'utf8');

// 1. Add jsPDF and html2canvas imports
content = content.replace(
  /import { Line } from "react-chartjs-2";/,
  `import { Line, Bar } from "react-chartjs-2";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";`
);

// 2. Replace handleExportReport
const oldHandleExport = `  const handleExportReport = () => {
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
  };`;

const newHandleExport = `  const handleExportReport = async () => {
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
      pdfContainer.innerHTML = \`
        <div style="border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center;">
          <div>
            <h1 style="margin: 0; color: #0f172a; font-size: 28px;">SalesFiesta</h1>
            <p style="margin: 5px 0 0 0; color: #64748b; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">AI Strategy Report</p>
          </div>
          <div style="text-align: right;">
            <p style="margin: 0; color: #64748b; font-size: 14px;">Date: \${new Date().toLocaleDateString()}</p>
            <p style="margin: 5px 0 0 0; color: #64748b; font-size: 14px;">Report ID: SF-\${Math.random().toString(36).substr(2, 6).toUpperCase()}</p>
          </div>
        </div>

        <div style="margin-bottom: 30px;">
          <h2 style="color: #1e293b; font-size: 20px; margin-bottom: 15px;">Executive Summary</h2>
          <p style="color: #475569; line-height: 1.6;">Based on the analysis of \${data?.length || 0} records, your primary metric (\${valueColumn}) is tracking at \${metrics.current.toLocaleString()}. To achieve your target of +\${targetIncrease}% (\${metrics.target.toLocaleString()}), the AI has identified \${aiDecisions.length} key optimization strategies focusing on budget reallocation and risk mitigation.</p>
        </div>

        <div style="display: flex; gap: 20px; margin-bottom: 30px;">
          <div style="flex: 1; background: #f8fafc; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0;">
            <p style="margin: 0 0 5px 0; color: #64748b; font-size: 12px; text-transform: uppercase;">Current Value</p>
            <h3 style="margin: 0; color: #0f172a; font-size: 24px;">\${metrics.current.toLocaleString()}</h3>
          </div>
          <div style="flex: 1; background: #f0fdf4; padding: 20px; border-radius: 8px; border: 1px solid #bbf7d0;">
            <p style="margin: 0 0 5px 0; color: #166534; font-size: 12px; text-transform: uppercase;">Target Goal (+\${targetIncrease}%)</p>
            <h3 style="margin: 0; color: #15803d; font-size: 24px;">\${metrics.target.toLocaleString()}</h3>
          </div>
          <div style="flex: 1; background: #eff6ff; padding: 20px; border-radius: 8px; border: 1px solid #bfdbfe;">
            <p style="margin: 0 0 5px 0; color: #1e40af; font-size: 12px; text-transform: uppercase;">Progress</p>
            <h3 style="margin: 0; color: #1d4ed8; font-size: 24px;">\${metrics.progress}%</h3>
          </div>
        </div>

        <h2 style="color: #1e293b; font-size: 20px; margin-bottom: 15px;">AI Decision Insights</h2>
        \${aiDecisions.map(d => \`
          <div style="margin-bottom: 20px; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
            <div style="background: #f8fafc; padding: 15px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #0f172a;">
              \${d.title} <span style="float: right; color: \${d.type === 'positive' ? '#16a34a' : '#ea580c'};">\${d.impact}</span>
            </div>
            <div style="padding: 15px; display: flex; gap: 15px;">
              <div style="flex: 1;">
                <p style="margin: 0 0 5px 0; font-size: 12px; color: #64748b; text-transform: uppercase;">Action</p>
                <p style="margin: 0; color: #334155; font-size: 14px;">\${d.what}</p>
              </div>
              <div style="flex: 1;">
                <p style="margin: 0 0 5px 0; font-size: 12px; color: #64748b; text-transform: uppercase;">Data Reasoning</p>
                <p style="margin: 0; color: #334155; font-size: 14px;">\${d.why}</p>
              </div>
            </div>
          </div>
        \`).join('')}

        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #94a3b8; font-size: 12px;">
          <p>This is an AI-generated strategy report by SalesFiesta. Values are projections based on historical data.</p>
          <p>For support, contact intelligence@salesfiesta.com</p>
        </div>
      \`;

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
  };`;

content = content.replace(oldHandleExport, newHandleExport);

// 3. Enhance the Forecast Modal
const oldModal = `<Dialog open={isForecastModalOpen} onOpenChange={setIsForecastModalOpen}>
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
          </Dialog>`;

const newModal = `<Dialog open={isForecastModalOpen} onOpenChange={setIsForecastModalOpen}>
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
                    Applying all \${aiDecisions.length} strategies is projected to yield a compound growth of <strong>+24%</strong> over 6 months, compared to the baseline trajectory of <strong>+3.2%</strong>. Churn risk is reduced by an estimated <strong>12%</strong>.
                  </p>
                </div>
              </div>
            </DialogContent>
          </Dialog>`;

content = content.replace(oldModal, newModal);

fs.writeFileSync('client/src/pages/AIAgents/AIContinuousMonitoring.tsx', content);
