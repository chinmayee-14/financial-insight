const fs = require('fs');

let content = fs.readFileSync('client/src/pages/AIAgents/NLQAgent.tsx', 'utf8');

// Update imports
content = content.replace(
  /import { \n  Upload, FileText, X, CheckCircle2, ChevronRight, \n  MessageSquare, Send, Mic, Download, BarChart2, Table as TableIcon,\n  Search, ArrowUp, ArrowDown, Eye, Copy\n} from "lucide-react";/,
  `import { 
  Upload, FileText, X, CheckCircle2, ChevronRight, 
  MessageSquare, Send, Mic, Download, BarChart2, Table as TableIcon,
  Search, ArrowUp, ArrowDown, Eye, Copy, TrendingUp, AlertTriangle, Lightbulb,
  ThumbsUp, Zap, Sparkles, AlertCircle
} from "lucide-react";`
);

// Add states
content = content.replace(
  /const \[visibleColumns, setVisibleColumns\] = useState<string\[\]>\(\[\]\);/,
  `const [visibleColumns, setVisibleColumns] = useState<string[]>([]);
  const [aiInsights, setAiInsights] = useState<any>(null);
  const [suggestedActions, setSuggestedActions] = useState<any[]>([]);`
);

// Update chart and analysis logic
const oldLogic = `      const chartData = {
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

      setResult({
        interpretation: \`AI understood: Analysis of \${valueCol} by \${labelCol} (\${chartType} representation)\`,
        type: chartType,
        chartData,
        rawData: data.slice(0, 50)
      });`;

const newLogic = `      const chartData = {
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
        summary: \`Based on the analysis of \${data.length} rows, the \${valueCol} shows significant variance across different \${labelCol}s. The top performer is \${data[0]?.[labelCol]} contributing a major share to the total.\`,
        trend: {
          label: "Overall Trend",
          value: "Positive Growth",
          desc: \`Average \${valueCol} is tracking at \${avgValue}\`,
          icon: "increase"
        },
        risk: {
          label: "Identified Risk",
          value: "Bottom 20% Underperforming",
          desc: \`The lowest items are 45% below average\`,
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
        interpretation: \`AI understood: Analysis of \${valueCol} by \${labelCol} (\${chartType} representation)\`,
        type: chartType,
        chartData,
        rawData: smartData.slice(0, 50)
      });
      
      setAiInsights(insightData);
      setSuggestedActions([
        \`Compare \${valueCol} across regions\`,
        \`Show bottom performers for \${labelCol}\`,
        \`Forecast next month \${valueCol}\`
      ]);`;

content = content.replace(oldLogic, newLogic);

// Add renderActionBadge function before renderChart
content = content.replace(
  /  const renderChart = \(\) => {/,
  `  const renderActionBadge = (action: string, type: string) => {
    switch(type) {
      case 'positive':
        return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-none"><ThumbsUp className="w-3 h-3 mr-1" />{action}</Badge>;
      case 'negative':
        return <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-200 border-none"><AlertTriangle className="w-3 h-3 mr-1" />{action}</Badge>;
      default:
        return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-none"><Eye className="w-3 h-3 mr-1" />{action}</Badge>;
    }
  };

  const renderChart = () => {`
);

// Replace UI (AI Answer Panel and Table modifications)
const oldUI = `                  <Card className="border-emerald-100 bg-emerald-50/30">
                    <CardContent className="py-4 flex items-center justify-between">
                      <div className="flex items-center gap-3 text-emerald-700">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        <span className="text-sm font-medium italic">{result.interpretation}</span>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={handleEdit} className="h-8 text-emerald-700 hover:bg-emerald-100">Edit Query</Button>
                        <Button variant="ghost" size="sm" onClick={handleCopy} className="h-8 text-emerald-700 hover:bg-emerald-100"><Copy className="w-3 h-3 mr-2" />Copy</Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Tabs defaultValue="chart" className="w-full">
                    <div className="flex justify-between items-center mb-4">
                      <TabsList className="bg-slate-100/50 p-1">
                        <TabsTrigger value="chart" className="gap-2"><BarChart2 className="w-4 h-4" />Visual View</TabsTrigger>
                        <TabsTrigger value="table" className="gap-2"><TableIcon className="w-4 h-4" />AI Data Grid</TabsTrigger>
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
                                      <td key={cIdx} className={\`px-6 py-4 \${isHigh ? 'text-emerald-600 font-bold bg-emerald-50/20' : 'text-slate-600'}\`}>
                                        {val?.toString()}
                                      </td>
                                    );
                                  })}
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
                  </Tabs>`;

const newUI = `                  {/* AI Answer Panel */}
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
                                      <td key={cIdx} className={\`px-6 py-4 \${isHigh ? 'text-emerald-600 font-bold bg-emerald-50/20' : 'text-slate-600'}\`}>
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
                  </Tabs>`;

content = content.replace(oldUI, newUI);

fs.writeFileSync('client/src/pages/AIAgents/NLQAgent.tsx', content);
