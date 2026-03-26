import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription,
  CardFooter 
} from "@/components/ui/card";
import { Link, useLocation } from "wouter";
import { 
  TrendingUp, 
  Users, 
  Target, 
  DollarSign, 
  Zap, 
  Brain, 
  BarChart3, 
  Cpu, 
  ShieldCheck, 
  Trophy,
  ArrowRight,
  Bell,
  Activity,
  ChevronRight,
  Sparkles,
  LayoutDashboard,
  CalendarDays,
  FileSearch,
  PhoneCall
} from "lucide-react";
import { motion } from "framer-motion";

export default function SalesManagement() {
  const [, setLocation] = useLocation();
  const metrics = [
    { title: "Total Pipeline", value: "$2.5M", icon: DollarSign, color: "bg-blue-500/10 text-blue-600", trend: "+15%" },
    { title: "Active Deals", value: "47", icon: Target, color: "bg-emerald-500/10 text-emerald-600", trend: "+3" },
    { title: "Sales Team", value: "12", icon: Users, color: "bg-purple-500/10 text-purple-600", trend: "Full-time" },
    { title: "Conversion Rate", value: "34%", icon: TrendingUp, color: "bg-orange-500/10 text-orange-600", trend: "+5%" }
  ];

  const aiFeatures = [
    {
      title: "Predictive Lead Scoring",
      description: "Automates lead scoring using ML on historical data; clusters leads into segments for targeted outreach.",
      benefits: "Improves prioritization & strategic visibility.",
      icon: Brain,
      tag: "Quantum ML",
      link: "/data-import"
    },
    {
      title: "Pricing Optimization",
      description: "Analyze demand and competitor data for optimal pricing suggestions with real-time market scans.",
      benefits: "Drives revenue growth & aids forecasting.",
      icon: BarChart3,
      tag: "Real-Time",
      link: "/data-import"
    },
    {
      title: "Team Collaboration Hubs",
      description: "AR-enhanced virtual rooms for remote meetings, overlaying deal data on shared screens.",
      benefits: "Enhances strategic planning & CRM.",
      icon: Cpu,
      tag: "AR/VR",
      link: "/sales-management"
    },
    {
      title: "Compliance Checker",
      description: "Scans deals for biases using AI; suggests fixes for inclusive and ethical targeting practices.",
      benefits: "Ensures transparent and fair insights.",
      icon: ShieldCheck,
      tag: "Compliance",
      link: "/data-import"
    }
  ];

  const teamPerformance = [
    { name: "Raj Kumar", deals: 15, revenue: "$450K", thisMonth: "$120K", progress: 85 },
    { name: "Priya Sharma", deals: 12, revenue: "$380K", thisMonth: "$80K", progress: 72 },
    { name: "Vikram Patel", deals: 10, revenue: "$320K", thisMonth: "$70K", progress: 61 }
  ];

  const recentActivity = [
    { activity: "New Deal Created: TechNova India", user: "Raj Kumar", time: "2 hours ago", icon: Sparkles, color: "text-blue-500" },
    { activity: "Deal Won: Global Solutions Ltd", user: "Priya Sharma", time: "4 hours ago", icon: Trophy, color: "text-emerald-500" },
    { activity: "Pipeline Update: 5 Deals Moved", user: "Vikram Patel", time: "6 hours ago", icon: Activity, color: "text-purple-500" }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50">
      <nav className="sticky top-0 z-50 w-full border-b border-slate-200/60 bg-white/80 backdrop-blur-xl">
        <div className="w-full px-4 md:px-6 lg:px-10 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/">
              <a className="flex items-center gap-2 group">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
                  <Zap className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-black tracking-tighter">SalesFiesta</span>
              </a>
            </Link>
            <div className="hidden md:flex items-center gap-6">
              <Link href="/sales-management"><a className="text-sm font-bold text-primary border-b-2 border-primary pb-5 pt-5 -mb-0.5">Management</a></Link>
              <Link href="/analysis"><a className="text-sm font-bold text-slate-500 hover:text-primary transition-colors">Analysis</a></Link>
              <Link href="/reporting"><a className="text-sm font-bold text-slate-500 hover:text-primary transition-colors">Reporting</a></Link>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="rounded-xl text-slate-500"><Bell className="h-5 w-5" /></Button>
            <div className="h-8 w-[1px] bg-slate-200" />
            <div className="flex items-center gap-3 pl-2">
              <div className="w-8 h-8 rounded-full bg-slate-200 border-2 border-white shadow-sm" />
              <span className="text-sm font-bold hidden sm:block">Admin Console</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-grow w-full px-4 md:px-6 lg:px-10 py-8">
        <div className="mb-8 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-between animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white shadow-md">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-black text-emerald-900 leading-none">System Active & Secure</p>
              <p className="text-xs font-bold text-emerald-600/80 mt-1">Quantum intelligence nodes operating at 100% capacity.</p>
            </div>
          </div>
          <Badge className="bg-emerald-500 text-white border-none font-black text-[10px]">Real-time</Badge>
        </div>

        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900">Sales Management</h1>
            <p className="text-lg text-slate-500 font-medium mt-1">Orchestrate your entire sales ecosystem with AI precision.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="rounded-xl border-slate-200 shadow-sm font-bold">Download Logs</Button>
            <Button className="rounded-xl shadow-lg shadow-primary/20 font-bold gap-2">
              <LayoutDashboard className="h-4 w-4" />
              Configure System
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {metrics.map((metric, i) => (
            <Card key={i} className="border-none shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-slate-200/60 transition-all group relative overflow-hidden bg-white">
              <div className={`absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform`}>
                <metric.icon className="h-16 w-16" />
              </div>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-500">{metric.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline justify-between">
                  <div className="text-3xl font-black text-slate-900 tracking-tighter">{metric.value}</div>
                  <div className={`flex items-center gap-1 text-xs font-bold ${metric.trend.includes('+') ? 'text-emerald-500' : 'text-slate-500'}`}>
                    <TrendingUp className="h-3 w-3" />
                    {metric.trend}
                  </div>
                </div>
                <div className="mt-4 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full ${metric.color.split(' ')[1]} rounded-full`} style={{ width: '65%' }} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-1.5 h-8 bg-primary rounded-full" />
            <h2 className="text-2xl font-black tracking-tight">AI & Predictive Modules</h2>
          </div>
          <div className="flex flex-row overflow-x-auto gap-8 pb-6 scrollbar-hide snap-x">
            {aiFeatures.map((feature, i) => (
              <Card key={i} className="group flex-shrink-0 w-80 flex flex-col border-none shadow-xl shadow-slate-200/40 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 bg-white snap-start">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-inner border border-slate-100">
                      <feature.icon className="h-6 w-6" />
                    </div>
                    <Badge className="bg-slate-50 text-slate-500 border-slate-100 font-black text-[9px] uppercase tracking-widest px-2 py-1">
                      {feature.tag}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl font-black leading-tight tracking-tight text-slate-900 group-hover:text-primary transition-colors">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-sm text-slate-500 font-medium leading-relaxed mb-6">
                    {feature.description}
                  </p>
                  <div className="p-4 rounded-2xl bg-slate-50/50 border border-slate-100">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Main Benefit</span>
                    </div>
                    <p className="text-xs text-slate-700 font-bold leading-snug">
                      {feature.benefits}
                    </p>
                  </div>
                </CardContent>
                <CardFooter className="pt-0 pb-6 px-6">
                  <Button 
                    onClick={() => setLocation(feature.link)}
                    className="w-full rounded-xl bg-slate-900 hover:bg-primary text-white font-bold h-11 transition-all group/btn shadow-lg shadow-slate-900/10 hover:shadow-primary/20"
                  >
                    Configure
                    <ChevronRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
                <Users className="h-6 w-6 text-primary" />
                Strategic Team Performance
              </h2>
              <Button variant="link" className="text-primary font-black text-xs uppercase tracking-widest gap-2">
                Full Directory <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid gap-6">
              {teamPerformance.map((member, i) => (
                <Card key={i} className="border-none shadow-lg shadow-slate-200/40 hover:shadow-xl transition-all group bg-white relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                      <div className="flex items-center gap-5">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-900 font-black text-2xl shadow-inner border border-white group-hover:scale-105 transition-transform">
                          {member.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-black text-slate-900 text-xl">{member.name}</p>
                          <div className="flex gap-4 text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">
                            <span className="flex items-center gap-1.5"><Target className="h-3.5 w-3.5" />{member.deals} deals</span>
                            <span>•</span>
                            <span className="text-slate-900">{member.revenue} Total</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex-1 max-w-xs">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Target Progress</span>
                          <span className="text-xs font-black text-primary">{member.progress}%</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${member.progress}%` }}
                            transition={{ duration: 1, delay: i * 0.2 }}
                            className="h-full bg-primary rounded-full shadow-[0_0_10px_rgba(59,130,246,0.3)]" 
                          />
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-black text-primary tracking-tighter">{member.thisMonth}</p>
                        <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest mt-1">MTD Contribution</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-2xl font-black tracking-tight mb-8 flex items-center gap-3">
              <Zap className="h-6 w-6 text-primary" />
              Live System Pulse
            </h3>
            <div className="relative pl-6 space-y-8 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200/60">
              {recentActivity.map((activity, i) => (
                <div key={i} className="relative group">
                  <div className={`absolute -left-[22px] top-1 h-4 w-4 rounded-full border-4 border-white shadow-md transition-all group-hover:scale-125 z-10 ${i === 0 ? 'bg-primary' : 'bg-slate-300'}`} />
                  <Card className="border-none shadow-md shadow-slate-200/40 hover:shadow-lg transition-all bg-white group-hover:-translate-x-1 duration-300">
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 border border-slate-100 ${activity.color} group-hover:scale-110 transition-transform`}>
                          <activity.icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <p className="font-black text-sm text-slate-900 leading-tight group-hover:text-primary transition-colors">{activity.activity}</p>
                          <div className="flex justify-between items-center mt-3">
                            <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{activity.user}</span>
                            <span className="text-[9px] text-slate-400 font-black font-mono">{activity.time}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
              <Button variant="outline" className="w-full rounded-xl border-slate-200 text-[10px] font-black uppercase tracking-widest h-10 hover:bg-white shadow-sm">
                Full Audit History
              </Button>
            </div>
          </div>
        </div>

        {/* Modern SaaS Sales Management Product Section */}
        <div className="mt-24 mb-16 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-50/50 to-white/20 rounded-[40px] -z-10" />
          <div className="px-6 py-20 text-center max-w-4xl mx-auto">
            <Badge className="bg-indigo-100 text-indigo-700 border-indigo-200 mb-6 font-black uppercase tracking-widest px-4 py-1.5">
              Enterprise Suite
            </Badge>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight mb-6">
              The ultimate platform to <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">close deals faster</span>.
            </h2>
            <p className="text-lg md:text-xl text-slate-500 font-medium mb-10 max-w-2xl mx-auto">
              Automate outreach, track every interaction, and empower your revenue team with our integrated, AI-driven sales CRM hub.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button className="w-full sm:w-auto h-14 px-8 rounded-2xl bg-slate-900 hover:bg-indigo-600 text-white font-black text-sm transition-all shadow-xl shadow-slate-900/20">
                Start Free Trial
              </Button>
              <Button variant="outline" className="w-full sm:w-auto h-14 px-8 rounded-2xl border-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-black text-sm transition-all shadow-sm">
                Get a Demo
              </Button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: "Lead Management", icon: Users, desc: "Capture, score, and route leads automatically based on intent and fit." },
              { title: "Sales Automation", icon: Zap, desc: "Set up multi-channel sequences to engage prospects without lifting a finger." },
              { title: "Deal Pipeline", icon: Target, desc: "Visualize and drag-and-drop deals through customized pipeline stages." },
              { title: "Meeting Scheduler", icon: CalendarDays, desc: "Share your calendar link and let clients book time directly on your schedule." },
              { title: "Call Tracking", icon: PhoneCall, desc: "Log calls, record conversations, and get AI transcripts directly in the CRM." },
              { title: "Document Tracking", icon: FileSearch, desc: "Know exactly when prospects open your proposals and which pages they read." }
            ].map((feature, i) => (
              <div key={i} className="group p-8 rounded-[32px] bg-white border border-slate-100 shadow-lg shadow-slate-200/40 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 mb-6 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-inner">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-black text-slate-900 mb-3 group-hover:text-indigo-600 transition-colors">{feature.title}</h3>
                <p className="text-slate-500 font-medium leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-6">
            <Card className="border-none bg-gradient-to-br from-indigo-600 to-purple-700 text-white rounded-[32px] shadow-xl shadow-indigo-600/20 overflow-hidden relative group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-700" />
              <CardContent className="p-10 relative z-10 flex flex-col justify-center items-center text-center h-full min-h-[200px]">
                <p className="text-indigo-100 font-bold text-sm uppercase tracking-widest mb-2">Win Rate Increase</p>
                <div className="text-5xl font-black tracking-tighter mb-1">+42%</div>
                <p className="text-indigo-200 text-xs font-medium">Average across enterprise clients</p>
              </CardContent>
            </Card>
            <Card className="border-none bg-slate-900 text-white rounded-[32px] shadow-xl shadow-slate-900/20 overflow-hidden relative group">
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl -ml-10 -mb-10 group-hover:scale-150 transition-transform duration-700" />
              <CardContent className="p-10 relative z-10 flex flex-col justify-center items-center text-center h-full min-h-[200px]">
                <p className="text-slate-400 font-bold text-sm uppercase tracking-widest mb-2">Deals Closed</p>
                <div className="text-5xl font-black text-emerald-400 tracking-tighter mb-1">10k+</div>
                <p className="text-slate-500 text-xs font-medium">Successfully processed this quarter</p>
              </CardContent>
            </Card>
            <Card className="border-none bg-white border border-slate-100 rounded-[32px] shadow-xl shadow-slate-200/40 overflow-hidden group">
              <CardContent className="p-10 flex flex-col justify-center items-center text-center h-full min-h-[200px]">
                <p className="text-slate-400 font-bold text-sm uppercase tracking-widest mb-2">Sales Cycle</p>
                <div className="text-5xl font-black text-indigo-600 tracking-tighter mb-1">3x</div>
                <p className="text-slate-500 text-xs font-medium">Faster than traditional CRMs</p>
              </CardContent>
            </Card>
          </div>
        </div>

      </main>
      <Footer />
    </div>
  );
}

function Badge({ children, className = "" }: { children: React.ReactNode, className?: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black border uppercase tracking-widest ${className}`}>
      {children}
    </span>
  );
}
