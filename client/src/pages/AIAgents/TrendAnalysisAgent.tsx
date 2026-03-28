import React, { useState } from "react";
import { 
  LineChart, TrendingDown, TrendingUp, Calendar, ArrowRight, Activity, 
  Target, AlertTriangle, AlertCircle, RefreshCw, BarChart2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Line, Bar } from 'react-chartjs-2';
import { useToast } from "@/hooks/use-toast";

export function TrendAnalysisAgent() {
  const { toast } = useToast();
  const [timeRange, setTimeRange] = useState("30");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Mock data for charts
  const revenueData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6 (Forecast)', 'Week 7 (Forecast)', 'Week 8 (Forecast)'],
    datasets: [
      {
        label: 'Actual Revenue',
        data: [120000, 135000, 125000, 145000, 140000, null, null, null],
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4
      },
      {
        label: 'Forecast',
        data: [null, null, null, null, 140000, 155000, 162000, 170000],
        borderColor: '#8b5cf6',
        borderDash: [5, 5],
        borderWidth: 2,
        tension: 0.4
      }
    ]
  };

  const productData = {
    labels: ['Product A', 'Product B', 'Product C', 'Product D', 'Product E'],
    datasets: [
      {
        label: 'Current Period',
        data: [45000, 32000, 28000, 15000, 8000],
        backgroundColor: '#3b82f6',
      },
      {
        label: 'Previous Period',
        data: [40000, 35000, 22000, 18000, 12000],
        backgroundColor: '#94a3b8',
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' as const },
    }
  };

  const handleRunAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      toast({
        title: "Analysis Complete",
        description: "Trend patterns and forecasts have been updated based on recent data."
      });
    }, 1500);
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <LineChart className="w-6 h-6 text-blue-600" />
            Decision Intelligence & Trend Analysis
          </h2>
          <p className="text-slate-500">Automated pattern recognition and predictive forecasting</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[150px] bg-white">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 Days</SelectItem>
              <SelectItem value="30">Last 30 Days</SelectItem>
              <SelectItem value="90">Last Quarter</SelectItem>
              <SelectItem value="365">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            onClick={handleRunAnalysis} 
            disabled={isAnalyzing}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isAnalyzing ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Activity className="w-4 h-4 mr-2" />}
            Refresh AI Models
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-slate-200">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Revenue Trend</p>
              <h4 className="text-xl font-bold text-slate-900">+12.4%</h4>
              <p className="text-xs text-emerald-600">vs previous period</p>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-slate-200">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-rose-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Highest Drop</p>
              <h4 className="text-xl font-bold text-slate-900">Product D</h4>
              <p className="text-xs text-rose-600">-16.6% volume</p>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-slate-200">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
              <Target className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Next Month Forecast</p>
              <h4 className="text-xl font-bold text-slate-900">$645k</h4>
              <p className="text-xs text-blue-600">85% confidence</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Anomaly Detected</p>
              <h4 className="text-xl font-bold text-slate-900">South Region</h4>
              <p className="text-xs text-amber-600">Unusual conversion drop</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-slate-200 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <LineChart className="w-5 h-5 text-blue-600" />
              Revenue Trajectory & Forecast
            </CardTitle>
            <CardDescription>ARIMA model predictions based on historical patterns</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <Line data={revenueData} options={chartOptions} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-rose-500" />
              Why did sales drop?
            </CardTitle>
            <CardDescription>Automated Root Cause Analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 mt-2">
              <div className="p-3 bg-rose-50 rounded-xl border border-rose-100">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-semibold text-rose-900 text-sm">Product D Drop</span>
                  <Badge variant="outline" className="text-[10px] bg-white border-rose-200 text-rose-700">-16.6%</Badge>
                </div>
                <p className="text-xs text-rose-700">Inventory shortage led to 4 days of stockout during peak promotion.</p>
              </div>
              
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-semibold text-amber-900 text-sm">Regional Softness</span>
                  <Badge variant="outline" className="text-[10px] bg-white border-amber-200 text-amber-700">South</Badge>
                </div>
                <p className="text-xs text-amber-700">Conversion rates in Southern region dropped by 4.2% YoY.</p>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-semibold text-emerald-900 text-sm">Recommendation</span>
                </div>
                <p className="text-xs text-emerald-700">Shift 15% ad spend from South to East region where ROAS is currently peaking.</p>
                <Button size="sm" className="w-full mt-2 bg-emerald-600 hover:bg-emerald-700 text-white h-7 text-xs">Apply Optimization</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 border-slate-200 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-indigo-600" />
              Underperforming Products Analysis
            </CardTitle>
            <CardDescription>Product performance comparison against previous period</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full">
              <Bar data={productData} options={chartOptions} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
