import React, { useState, useRef } from "react";
import { 
  Upload, FileText, X, Files, ArrowRightLeft, 
  CheckCircle2, AlertCircle, Download, LayoutGrid, ListFilter,
  Columns, GitMerge, Search, Filter
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";

export function CrossFileAnalysisAgent() {
  const [files, setFiles] = useState<any[]>([
    { id: '1', name: 'package.json', size: '3.9 KB', rows: 19, cols: 2 },
    { id: '2', name: 'pnpm-lock.yaml', size: '400 KB', rows: 6128, cols: 2 },
    { id: '3', name: 'pnpm-workspace.yaml', size: '2.5 KB', rows: 160, cols: 2 },
    { id: '4', name: '.gitattributes', size: '0.1 KB', rows: 2, cols: 2 },
    { id: '5', name: '.gitignore', size: '0.5 KB', rows: 50, cols: 2 },
    { id: '6', name: '.npmrc', size: '0.1 KB', rows: 3, cols: 2 },
    { id: '7', name: '.replit', size: '0.5 KB', rows: 27, cols: 2 },
    { id: '8', name: '.replitignore', size: '0.1 KB', rows: 6, cols: 2 },
    { id: '9', name: 'replit.md', size: '4.5 KB', rows: 118, cols: 2 },
    { id: '10', name: 'tsconfig.base.json', size: '0.6 KB', rows: 26, cols: 2 },
    { id: '11', name: 'tsconfig.json', size: '0.4 KB', rows: 20, cols: 2 },
  ]);
  const [uploading, setUploading] = useState(false);
  const [mode, setMode] = useState("compare");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length > 0) {
      setUploading(true);
      const newFiles = selectedFiles.map(f => ({
        id: Math.random().toString(36).substr(2, 9),
        name: f.name,
        size: (f.size / 1024).toFixed(1) + " KB",
        rows: Math.floor(Math.random() * 5000) + 100,
        cols: Math.floor(Math.random() * 20) + 5
      }));

      setTimeout(() => {
        setFiles(prev => [...prev, ...newFiles].slice(0, 10));
        setUploading(false);
      }, 1500);
    }
  };

  const removeFile = (id: string) => {
    setFiles(files.filter(f => f.id !== id));
  };

  return (
    <div className="p-8 space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Dataset Manager</h3>
            <div 
              className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:border-blue-400 transition-all cursor-pointer bg-white group"
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                multiple 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                className="hidden" 
              />
              <div className="bg-blue-50 w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                <Files className="w-6 h-6 text-blue-600" />
              </div>
              <p className="text-sm font-bold text-slate-900 mb-1">Upload Multiple</p>
              <p className="text-xs text-slate-500">Up to 10 files (CSV, XLSX)</p>
            </div>

            {uploading && (
              <Card className="border-blue-100 overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="animate-spin rounded-full h-3 w-3 border-2 border-blue-600 border-t-transparent"></div>
                    <span className="text-xs font-medium text-blue-600 uppercase tracking-wider">Processing datasets...</span>
                  </div>
                  <Progress value={65} className="h-1" />
                </CardContent>
              </Card>
            )}

            <div className="space-y-2">
              {files.map(file => (
                <div key={file.id} className="group relative bg-white border border-slate-100 rounded-xl p-3 hover:shadow-md hover:border-blue-100 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="bg-slate-50 p-2 rounded-lg group-hover:bg-blue-50 transition-colors">
                      <FileText className="w-4 h-4 text-slate-400 group-hover:text-blue-600" />
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-sm font-bold text-slate-900 truncate pr-6">{file.name}</p>
                      <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">
                        {file.rows} ROWS • {file.cols} COLS
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => removeFile(file.id)}
                    className="absolute top-2 right-2 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {files.length > 0 && (
                <Button variant="ghost" className="w-full text-slate-400 text-xs font-bold uppercase tracking-widest" onClick={() => setFiles([])}>
                  Clear All
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-6">
          {files.length < 2 ? (
            <Card className="min-h-[500px] flex items-center justify-center border-slate-100 bg-slate-50/30">
              <div className="text-center max-w-sm">
                <div className="bg-slate-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <ArrowRightLeft className="w-8 h-8 text-slate-400" />
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-2">Ready for Comparison</h4>
                <p className="text-slate-500">Upload at least two files to start side-by-side analysis, difference detection, and intelligent data merging.</p>
              </div>
            </Card>
          ) : (
            <>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <Tabs value={mode} onValueChange={setMode} className="w-full md:w-auto">
                  <TabsList className="bg-slate-100/50 p-1">
                    <TabsTrigger value="compare" className="gap-2 px-6">
                      <LayoutGrid className="w-4 h-4" />
                      Side-by-Side
                    </TabsTrigger>
                    <TabsTrigger value="diff" className="gap-2 px-6">
                      <ListFilter className="w-4 h-4" />
                      Differences
                    </TabsTrigger>
                    <TabsTrigger value="merge" className="gap-2 px-6">
                      <GitMerge className="w-4 h-4" />
                      Merge Files
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
                <div className="flex gap-2 w-full md:w-auto">
                  <Button variant="outline" className="flex-1 md:flex-none gap-2 h-10 px-6 rounded-xl border-slate-200">
                    <Search className="w-4 h-4" />
                    Quick Scan
                  </Button>
                  <Button className="flex-1 md:flex-none gap-2 h-10 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/20">
                    <Download className="w-4 h-4" />
                    Unified Export
                  </Button>
                </div>
              </div>

              {mode === "compare" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[files[0], files[1]].map((file, idx) => (
                    <Card key={idx} className="border-slate-100 shadow-sm overflow-hidden bg-white">
                      <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4 px-6">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-3">
                            <Badge className="bg-blue-600 h-6 w-6 p-0 flex items-center justify-center rounded-lg">{idx === 0 ? "A" : "B"}</Badge>
                            <span className="font-bold text-slate-900 truncate max-w-[150px]">{file.name}</span>
                          </div>
                          <Badge variant="outline" className="bg-white">{file.rows} Records</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="p-0">
                        <div className="overflow-x-auto">
                          <table className="w-full text-[11px] text-left">
                            <thead className="bg-white border-b border-slate-100">
                              <tr>
                                <th className="px-4 py-3 font-bold uppercase text-slate-400">ID</th>
                                <th className="px-4 py-3 font-bold uppercase text-slate-400">Date</th>
                                <th className="px-4 py-3 font-bold uppercase text-slate-400">Product</th>
                                <th className="px-4 py-3 font-bold uppercase text-slate-400">Value</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                              {[1, 2, 3, 4, 5, 6].map(i => (
                                <tr key={i} className="hover:bg-slate-50 transition-colors">
                                  <td className="px-4 py-3 font-medium text-slate-900">#00{i}</td>
                                  <td className="px-4 py-3 text-slate-500">2024-0{idx + 1}-1{i}</td>
                                  <td className="px-4 py-3 text-slate-500">SaaS Platform {i}</td>
                                  <td className="px-4 py-3 font-bold text-slate-900">${(Math.random() * 1000).toFixed(0)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <div className="p-4 bg-slate-50/30 border-t border-slate-100 flex justify-center">
                          <Button variant="ghost" size="sm" className="text-blue-600 h-8 font-bold text-xs uppercase tracking-widest">
                            Sync Scroll Enabled
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {mode === "diff" && (
                <Card className="border-slate-100 shadow-sm overflow-hidden bg-white">
                  <CardHeader className="border-b border-slate-100 bg-slate-50/30">
                    <div className="flex flex-col md:flex-row justify-between gap-4">
                      <div className="flex gap-6">
                        <div className="text-center">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Added</p>
                          <p className="text-2xl font-bold text-emerald-600">45</p>
                        </div>
                        <div className="text-center">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Removed</p>
                          <p className="text-2xl font-bold text-red-600">12</p>
                        </div>
                        <div className="text-center">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Modified</p>
                          <p className="text-2xl font-bold text-amber-500">23</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="h-9 px-4 rounded-lg gap-2">
                          <Filter className="w-4 h-4" />
                          Filter Changes
                        </Button>
                        <Button variant="secondary" size="sm" className="h-9 px-4 rounded-lg gap-2">
                          Highlight All
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50/50 text-slate-500 border-b border-slate-100">
                        <tr>
                          <th className="px-6 py-4 font-bold uppercase tracking-widest">Status</th>
                          <th className="px-6 py-4 font-bold uppercase tracking-widest">Primary Key</th>
                          <th className="px-6 py-4 font-bold uppercase tracking-widest">Detected Change</th>
                          <th className="px-6 py-4 font-bold uppercase tracking-widest">Source</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        <tr className="bg-emerald-50/20 hover:bg-emerald-50 transition-colors">
                          <td className="px-6 py-4"><Badge className="bg-emerald-500 hover:bg-emerald-500 border-none">NEW</Badge></td>
                          <td className="px-6 py-4 font-bold">USR-9482</td>
                          <td className="px-6 py-4 text-emerald-700 font-medium">Row added in {files[1].name}</td>
                          <td className="px-6 py-4 text-slate-400 italic">Dataset B</td>
                        </tr>
                        <tr className="bg-red-50/20 hover:bg-red-50 transition-colors">
                          <td className="px-6 py-4"><Badge className="bg-red-500 hover:bg-red-500 border-none">DELETED</Badge></td>
                          <td className="px-6 py-4 font-bold">USR-1205</td>
                          <td className="px-6 py-4 text-red-700 font-medium">Row missing in {files[1].name}</td>
                          <td className="px-6 py-4 text-slate-400 italic">Dataset A</td>
                        </tr>
                        <tr className="bg-amber-50/20 hover:bg-amber-50 transition-colors">
                          <td className="px-6 py-4"><Badge className="bg-amber-500 hover:bg-amber-500 border-none">CHANGED</Badge></td>
                          <td className="px-6 py-4 font-bold">USR-7731</td>
                          <td className="px-6 py-4 text-amber-700 font-medium font-mono text-[10px]">VALUE: $450.00 → $512.50</td>
                          <td className="px-6 py-4 text-slate-400 italic">Both</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}

              {mode === "merge" && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="md:col-span-1 border-slate-100 shadow-sm bg-white">
                      <CardHeader className="pb-4">
                        <CardTitle className="text-sm font-bold text-slate-400 uppercase tracking-widest">Configuration</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Matching Key Column</label>
                          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center cursor-pointer hover:border-blue-300 transition-colors">
                            <div className="flex items-center gap-2">
                              <Columns className="w-4 h-4 text-blue-500" />
                              <span className="text-sm font-bold">user_id</span>
                            </div>
                            <Badge variant="outline" className="bg-white text-[10px]">99% Match</Badge>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Merge Strategy</label>
                          <div className="space-y-2">
                            {["Keep A (Primary)", "Keep B (Updated)", "Keep Newest", "Intelligent Fusion"].map((s, i) => (
                              <div key={i} className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${i === 3 ? "border-blue-500 bg-blue-50/50 shadow-sm" : "border-slate-100 hover:bg-slate-50"}`}>
                                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${i === 3 ? "border-blue-500" : "border-slate-300"}`}>
                                  {i === 3 && <div className="w-2 h-2 bg-blue-500 rounded-full" />}
                                </div>
                                <span className={`text-sm ${i === 3 ? "font-bold text-blue-700" : "font-medium text-slate-600"}`}>{s}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <Button className="w-full h-12 rounded-xl bg-slate-900 hover:bg-black text-white font-bold gap-2">
                          <GitMerge className="w-4 h-4" />
                          Execute Merge
                        </Button>
                      </CardContent>
                    </Card>

                    <Card className="md:col-span-2 border-slate-100 shadow-sm overflow-hidden bg-white">
                      <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-bold text-slate-400 uppercase tracking-widest">Preview Result</CardTitle>
                        <Badge className="bg-blue-600">6,245 Merged Rows</Badge>
                      </CardHeader>
                      <div className="min-h-[400px] flex items-center justify-center bg-slate-50/30">
                        <div className="text-center p-8">
                          <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mx-auto mb-6">
                            <LayoutGrid className="w-8 h-8 text-blue-600" />
                          </div>
                          <h4 className="text-lg font-bold text-slate-900 mb-2">Ready to Process</h4>
                          <p className="text-sm text-slate-500 mb-6">Click execute to generate the unified dataset based on your chosen merge strategy.</p>
                          <div className="flex gap-4 justify-center">
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                              <span className="text-xs font-medium text-slate-600">Keys Matched</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <AlertCircle className="w-4 h-4 text-amber-500" />
                              <span className="text-xs font-medium text-slate-600">2 Conflict Warnings</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
