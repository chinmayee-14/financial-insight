import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Sparkles, Target, Mail, MessageSquare, BarChart3, Zap } from "lucide-react";

export default function MarketingSolutions() {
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
          <h1 className="text-4xl font-heading font-bold mb-2">AI-Powered Marketing Solutions</h1>
          <p className="text-lg text-muted-foreground">Identify high-intent leads, automate experiences, and launch cross-channel campaigns</p>
        </div>

        {/* AI-Powered Lead Identification */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-8 border border-primary/20">
            <div className="flex items-start gap-4 mb-6">
              <div className="p-3 bg-primary/20 rounded-lg">
                <Target className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-foreground mb-2">High-Intent Lead Identification</h3>
                <p className="text-muted-foreground mb-4">
                  AI analyzes your customer data to identify prospects most likely to convert. Get instant scoring for every lead in your system.
                </p>
                <div className="space-y-2 text-sm mb-6">
                  <p className="text-muted-foreground">✓ Behavioral pattern analysis</p>
                  <p className="text-muted-foreground">✓ Predictive scoring (0-100)</p>
                  <p className="text-muted-foreground">✓ Real-time lead qualification</p>
                  <p className="text-muted-foreground">✓ Churn risk detection</p>
                </div>
                <Button className="bg-primary hover:bg-primary/90 text-white" onClick={() => alert('Lead Scoring enabled!')}>Enable Lead Scoring</Button>
              </div>
            </div>
          </div>

          <Card className="border-primary/20 hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Your Lead Score Performance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <p className="text-sm text-muted-foreground font-medium mb-2">Average Lead Score</p>
                <div className="text-3xl font-bold text-primary">72/100</div>
                <p className="text-xs text-green-600 mt-1">↑ +8 points this month</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium mb-2">Hot Leads (80+)</p>
                <div className="text-3xl font-bold text-green-600">1,247</div>
                <p className="text-xs text-muted-foreground mt-1">Ready for sales outreach</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium mb-2">Conversion Rate</p>
                <div className="text-3xl font-bold text-primary">34%</div>
                <p className="text-xs text-green-600 mt-1">↑ +5% above industry average</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Personalized Customer Experiences */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          <Card className="border-primary/20 hover:shadow-lg transition-shadow order-2 lg:order-1">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Mail className="h-5 w-5 text-primary" />
                Campaign Performance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Open Rate</span>
                    <span className="font-semibold text-primary">42%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-[42%]"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Click Rate</span>
                    <span className="font-semibold text-primary">18%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-[18%]"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Conversion Rate</span>
                    <span className="font-semibold text-primary">6.2%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-[62%]"></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="bg-gradient-to-br from-blue-50 to-blue-5 rounded-xl p-8 border border-blue-200 order-1 lg:order-2">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <MessageSquare className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-foreground mb-2">Personalized Customer Experiences</h3>
                <p className="text-muted-foreground mb-4">
                  Automate personalized emails, messages, and content based on customer behavior and preferences.
                </p>
                <div className="space-y-2 text-sm mb-6">
                  <p className="text-muted-foreground">✓ Behavioral email sequences</p>
                  <p className="text-muted-foreground">✓ Dynamic content personalization</p>
                  <p className="text-muted-foreground">✓ SMS and push notifications</p>
                  <p className="text-muted-foreground">✓ Multi-language support</p>
                </div>
                <Button variant="outline" className="border-blue-200 text-blue-600 hover:bg-blue-50" onClick={() => alert('Campaign builder launched!')}>
                  Create Campaign
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Cross-Channel Campaigns */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Mail className="h-5 w-5 text-primary" />
                Email Marketing
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground text-sm">
                Send automated, personalized emails that engage your audience and drive conversions.
              </p>
              <div>
                <p className="text-xs text-muted-foreground font-medium mb-1">Active Campaigns</p>
                <p className="text-2xl font-bold text-primary">12</p>
              </div>
              <Button variant="outline" className="w-full" onClick={() => alert('Email marketing configured!')}>Configure</Button>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                SMS & Push
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground text-sm">
                Reach customers instantly with SMS and push notifications on mobile devices.
              </p>
              <div>
                <p className="text-xs text-muted-foreground font-medium mb-1">Messages Sent</p>
                <p className="text-2xl font-bold text-primary">48.2K</p>
              </div>
              <Button variant="outline" className="w-full" onClick={() => alert('SMS & Push configured!')}>Configure</Button>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Social Media
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground text-sm">
                Schedule and automate social media posts across all your favorite platforms.
              </p>
              <div>
                <p className="text-xs text-muted-foreground font-medium mb-1">Scheduled Posts</p>
                <p className="text-2xl font-bold text-primary">156</p>
              </div>
              <Button variant="outline" className="w-full" onClick={() => alert('Social media configured!')}>Configure</Button>
            </CardContent>
          </Card>
        </div>

        {/* AI Recommendations */}
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <Sparkles className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-foreground mb-2">AI Recommendation: Segment Your Audience</h4>
                <p className="text-muted-foreground text-sm">
                  Based on your data, we recommend creating 4 key audience segments: High-value customers, At-risk customers, New prospects, and Inactive users. This will improve your campaign performance by up to 35%.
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
