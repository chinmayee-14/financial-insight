import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Shield, Zap, CheckCircle, AlertCircle, Sparkles } from "lucide-react";

export default function DataQualityTools() {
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
          <h1 className="text-4xl font-heading font-bold mb-2">Data Quality Management</h1>
          <p className="text-lg text-muted-foreground">Clean, consistent, and actionable data with AI-powered automation</p>
        </div>

        {/* Data Quality Overview */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          <div className="bg-gradient-to-br from-blue-50 to-blue-5 rounded-xl p-8 border border-blue-200">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Shield className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-foreground mb-2">Data Quality Overview</h3>
                <p className="text-muted-foreground mb-4">
                  Monitor and improve data health automatically with AI-powered quality management.
                </p>
                <div className="space-y-2 text-sm mb-6">
                  <p className="text-muted-foreground">✓ Real-time quality monitoring</p>
                  <p className="text-muted-foreground">✓ Automated issue detection</p>
                  <p className="text-muted-foreground">✓ Quality score tracking</p>
                  <p className="text-muted-foreground">✓ Impact on revenue</p>
                </div>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => alert('Data quality monitoring enabled!')}>Enable Monitoring</Button>
              </div>
            </div>
          </div>

          <Card className="border-blue-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Shield className="h-5 w-5 text-blue-600" />
                Quality Metrics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <p className="text-sm text-muted-foreground font-medium mb-2">Overall Data Quality</p>
                <div className="text-3xl font-bold text-blue-600">87%</div>
                <p className="text-xs text-muted-foreground mt-1">Above industry average</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium mb-2">Issues Detected</p>
                <div className="text-3xl font-bold text-orange-500">243</div>
                <p className="text-xs text-orange-600 mt-1">143 auto-fixed this month</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium mb-2">Data Completeness</p>
                <div className="text-3xl font-bold text-primary">94%</div>
                <p className="text-xs text-green-600 mt-1">↑ +5% this quarter</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Issues & Fixes */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          <Card className="border-orange-200 hover:shadow-lg transition-shadow order-2 lg:order-1">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-orange-500" />
                Top Issues
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg border border-orange-200">
                  <AlertCircle className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground text-sm">Missing email addresses (145 records)</p>
                    <p className="text-xs text-muted-foreground mt-1">Critical for marketing campaigns</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground text-sm">Duplicate records (78 sets)</p>
                    <p className="text-xs text-muted-foreground mt-1">Inflating customer count</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground text-sm">Inconsistent phone formats (324)</p>
                    <p className="text-xs text-muted-foreground mt-1">Standardization needed</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="bg-gradient-to-br from-green-50 to-green-5 rounded-xl p-8 border border-green-200 order-1 lg:order-2">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Zap className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-foreground mb-2">Automation Workflows</h3>
                <p className="text-muted-foreground mb-4">
                  Create custom rules to fix formatting issues and keep data consistent across your system.
                </p>
                <div className="space-y-2 text-sm mb-6">
                  <p className="text-muted-foreground">✓ Auto-deduplication</p>
                  <p className="text-muted-foreground">✓ Format standardization</p>
                  <p className="text-muted-foreground">✓ Missing value handling</p>
                  <p className="text-muted-foreground">✓ Custom validation rules</p>
                </div>
                <Button variant="outline" className="border-green-200 text-green-600 hover:bg-green-50" onClick={() => alert('Workflow builder launched!')}>
                  Configure Workflows
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Quality Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                Duplicate Detection
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground text-sm">
                Find and merge duplicate records automatically with AI-powered matching.
              </p>
              <div>
                <p className="text-xs text-muted-foreground font-medium mb-1">Duplicates Found</p>
                <p className="text-2xl font-bold text-primary">78</p>
              </div>
              <Button variant="outline" className="w-full" onClick={() => alert('Duplicate detection loaded!')}>Review & Merge</Button>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                Format Standardization
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground text-sm">
                Standardize phone numbers, addresses, and other fields across your database.
              </p>
              <div>
                <p className="text-xs text-muted-foreground font-medium mb-1">Issues Fixed</p>
                <p className="text-2xl font-bold text-primary">324</p>
              </div>
              <Button variant="outline" className="w-full" onClick={() => alert('Format rules configured!')}>Configure Rules</Button>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Validation Rules
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground text-sm">
                Create custom validation rules to prevent bad data from entering your system.
              </p>
              <div>
                <p className="text-xs text-muted-foreground font-medium mb-1">Rules Active</p>
                <p className="text-2xl font-bold text-primary">12</p>
              </div>
              <Button variant="outline" className="w-full" onClick={() => alert('Validation rules editor opened!')}>Edit Rules</Button>
            </CardContent>
          </Card>
        </div>

        {/* AI Recommendations */}
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <Sparkles className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-foreground mb-2">AI Recommendation: Priority Actions</h4>
                <p className="text-muted-foreground text-sm mb-3">
                  Fixing the 145 missing email addresses would improve your marketing campaign reach by 12%. Enable auto-enrichment to find these emails from public sources automatically.
                </p>
                <Button className="bg-primary hover:bg-primary/90 text-white" size="sm" onClick={() => alert('Auto-enrichment enabled!')}>
                  Enable Auto-Enrichment
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
