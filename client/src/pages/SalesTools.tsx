import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link, useLocation } from "wouter";
import { ArrowLeft, TrendingUp, AlertTriangle, Target, BarChart3, Sparkles } from "lucide-react";

export default function SalesTools() {
  const [, setLocation] = useLocation();
  return (
    <div className="min-h-screen flex flex-col bg-background">
            <main className="flex-grow w-full px-4 md:px-6 lg:px-10 py-12">
        <div className="mb-8">
          <Link href="/data-import">
            <a className="flex items-center gap-2 text-primary hover:text-primary/80 mb-6 font-semibold transition-colors">
              <ArrowLeft className="h-4 w-4" />
              Back to Data Import
            </a>
          </Link>
          <h1 className="text-4xl font-heading font-bold mb-2">Sales Growth Tools</h1>
          <p className="text-lg text-muted-foreground">Close more deals with AI-powered insights and pipeline optimization</p>
        </div>

        {/* Pipeline Health */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          <div className="bg-gradient-to-br from-green-50 to-green-5 rounded-xl p-8 border border-green-200">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-foreground mb-2">Pipeline Health Analysis</h3>
                <p className="text-muted-foreground mb-4">
                  AI identifies bottlenecks in your sales process and recommends optimization strategies.
                </p>
                <div className="space-y-2 text-sm mb-6">
                  <p className="text-muted-foreground">✓ Stage duration analysis</p>
                  <p className="text-muted-foreground">✓ Win/loss pattern detection</p>
                  <p className="text-muted-foreground">✓ Revenue forecasting</p>
                  <p className="text-muted-foreground">✓ Deal probability scoring</p>
                </div>
                <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={() => alert('Pipeline analysis loaded!')}>Analyze Pipeline</Button>
              </div>
            </div>
          </div>

          <Card className="border-green-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-green-600" />
                Your Pipeline Health
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <p className="text-sm text-muted-foreground font-medium mb-2">Overall Health Score</p>
                <div className="text-3xl font-bold text-green-600">78%</div>
                <p className="text-xs text-muted-foreground mt-1">Well-structured pipeline</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium mb-2">Average Sales Cycle</p>
                <div className="text-3xl font-bold text-primary">45 days</div>
                <p className="text-xs text-muted-foreground mt-1">Consistent with industry standards</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium mb-2">Forecast Accuracy</p>
                <div className="text-3xl font-bold text-green-600">89%</div>
                <p className="text-xs text-green-600 mt-1">Excellent prediction accuracy</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Churn Prediction */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          <Card className="border-orange-200 hover:shadow-lg transition-shadow order-2 lg:order-1">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                At-Risk Accounts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                <h4 className="font-semibold text-orange-900 mb-2">Immediate Action Required</h4>
                <div className="space-y-2 text-sm text-orange-800">
                  <p>• TechNova India - No activity for 30 days</p>
                  <p>• Global Solutions Ltd - Support ticket open</p>
                  <p>• StartupHub India - License renewal due</p>
                </div>
              </div>
              <Button variant="outline" className="w-full border-orange-200 text-orange-600 hover:bg-orange-50" onClick={() => alert('At-risk accounts loaded!')}>
                Review At-Risk Accounts
              </Button>
            </CardContent>
          </Card>

          <div className="bg-gradient-to-br from-orange-50 to-orange-5 rounded-xl p-8 border border-orange-200 order-1 lg:order-2">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-foreground mb-2">Churn Prediction & Prevention</h3>
                <p className="text-muted-foreground mb-4">
                  Identify customers at risk of leaving and take proactive steps to retain them.
                </p>
                <div className="space-y-2 text-sm mb-6">
                  <p className="text-muted-foreground">✓ Early warning indicators</p>
                  <p className="text-muted-foreground">✓ Retention action plans</p>
                  <p className="text-muted-foreground">✓ Success manager alerts</p>
                  <p className="text-muted-foreground">✓ Renewal forecasting</p>
                </div>
                <Button variant="outline" className="border-orange-200 text-orange-600 hover:bg-orange-50" onClick={() => alert('Churn alerts enabled!')}>
                  Enable Churn Alerts
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Sales Tools Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Deal Intelligence
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground text-sm">
                Get AI-powered insights on every deal in your pipeline with next-best-action recommendations.
              </p>
              <div>
                <p className="text-xs text-muted-foreground font-medium mb-1">Active Deals</p>
                <p className="text-2xl font-bold text-primary">47</p>
              </div>
              <Button variant="outline" className="w-full" onClick={() => alert('Deal intelligence loaded!')}>View Deals</Button>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Win/Loss Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground text-sm">
                Understand why deals win or lose with competitive intelligence and outcome analysis.
              </p>
              <div>
                <p className="text-xs text-muted-foreground font-medium mb-1">Win Rate</p>
                <p className="text-2xl font-bold text-green-600">34%</p>
              </div>
              <Button variant="outline" className="w-full" onClick={() => alert('Win/loss analysis loaded!')}>Analyze Wins</Button>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Revenue Forecast
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground text-sm">
                Accurate revenue predictions based on historical data and pipeline analysis.
              </p>
              <div>
                <p className="text-xs text-muted-foreground font-medium mb-1">Q4 Forecast</p>
                <p className="text-2xl font-bold text-primary">₹8.5M</p>
              </div>
              <Button variant="outline" className="w-full" onClick={() => alert('Revenue forecast loaded!')}>View Forecast</Button>
            </CardContent>
          </Card>
        </div>

        {/* AI Recommendations */}
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <Sparkles className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-foreground mb-2">AI Recommendation: Focus on Enterprise Deals</h4>
                <p className="text-muted-foreground text-sm">
                  Your data shows enterprise deals (₹500K+) close 3x faster than mid-market deals. We recommend allocating 60% of your team's focus to enterprise opportunities to maximize revenue in the next quarter.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
