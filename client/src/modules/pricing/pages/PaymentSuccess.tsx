import { useEffect } from "react";
import { useRoute, Link } from "wouter";
import confetti from "canvas-confetti";

import { usePayment } from "@/hooks/use-payments";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/format";
import { CheckCircle, Download, ArrowRight, Building2, MapPin, ReceiptText, Brain, Briefcase, Zap, Clock, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function Success() {
  const [, params] = useRoute("/success/:id");
  const { data: payment, isLoading, error } = usePayment(params?.id || "");

  useEffect(() => {
    if (payment?.paymentStatus === "success") {
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);

      return () => clearInterval(interval);
    }
  }, [payment]);

  // Mock plan details for the receipt
  const getPlanDetails = (planName: string) => {
    if (planName === "Starter") {
      return {
        features: ["Up to 5 team members", "100 invoices per month", "Basic reporting dashboard", "Email support"],
        value: { roi: "12%", hoursSaved: "15 hrs/mo", efficiency: "+20%" },
        insight: "Your selection of the Starter plan is perfectly aligned with small team operations. Data suggests teams migrating to this tier observe a 20% faster invoice processing time within the first 30 days."
      };
    }
    return {
      features: ["Unlimited team members", "Unlimited invoices", "Advanced analytics & exports", "24/7 Priority support", "Custom branding"],
      value: { roi: "34%", hoursSaved: "40+ hrs/mo", efficiency: "+45%" },
      insight: "Excellent choice. The Professional plan's advanced analytics are utilized by our top-performing clients to identify revenue bottlenecks. Expected time savings from automated exports average 40+ hours monthly."
    };
  };

  const handleDownloadPDF = () => {
    // Find the receipt element
    const receiptEl = document.getElementById('receipt-content');
    if (!receiptEl) return;
    
    // Add a temporary class to ensure light theme for PDF
    const originalTheme = document.documentElement.classList.contains('dark');
    if (originalTheme) {
      document.documentElement.classList.remove('dark');
    }
    
    // In a real app, this would use html2canvas + jsPDF
    // Since we're in mockup mode, we'll just trigger a visual print prompt
    window.print();
    
    // Restore theme
    if (originalTheme) {
      document.documentElement.classList.add('dark');
    }
  };

  return (
    <div className="flex-1 w-full bg-background flex flex-col">
      <main className="flex-1 w-full px-4 md:px-6 lg:px-10 py-12 flex flex-col items-center">
        {isLoading ? (
          <div className="w-full max-w-3xl space-y-6 animate-pulse mt-8">
            <Skeleton className="h-32 w-32 rounded-full mx-auto" />
            <Skeleton className="h-12 w-3/4 mx-auto" />
            <Skeleton className="h-96 w-full rounded-xl" />
          </div>
        ) : error || !payment ? (
          <div className="text-center mt-20">
            <h2 className="text-2xl font-bold text-destructive mb-2">Could not load payment details</h2>
            <p className="text-muted-foreground mb-6">The payment record might be unavailable or invalid.</p>
            <Link href="/">
              <Button>Return Home</Button>
            </Link>
          </div>
        ) : (
          <div className="w-full max-w-3xl animate-in fade-in slide-in-from-bottom-8 duration-700 mt-4">
            <div className="text-center mb-10 print:hidden">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-6 shadow-inner">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h1 className="font-display text-4xl font-bold text-foreground mb-3">Payment Successful!</h1>
              <p className="text-lg text-muted-foreground">
                Thank you for subscribing to the {payment.planName} plan.
              </p>
            </div>

            {/* PDF Receipt Container */}
            <Card id="receipt-content" className="bg-white text-slate-900 p-0 overflow-hidden shadow-xl border-border/60 max-w-4xl mx-auto printable-receipt">
              {/* Header */}
              <div className="bg-slate-50 px-8 py-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm">
                    <Zap className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-xl text-slate-900 tracking-tight">SaaS Nexus</h2>
                    <p className="text-xs text-slate-500 font-medium tracking-wide">INTELLIGENT BILLING</p>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <h3 className="font-bold text-slate-800 text-lg uppercase tracking-widest mb-1">Tax Invoice</h3>
                  <p className="text-sm font-mono text-slate-500">INV-{payment.receiptId.substring(0, 8).toUpperCase()}</p>
                  <p className="text-sm text-slate-500">{format(new Date(payment.createdAt), 'MMMM dd, yyyy')}</p>
                </div>
              </div>
              
              <div className="p-8">
                {/* Customer Info */}
                <div className="flex flex-col sm:flex-row justify-between mb-10 gap-8">
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5"/> Billed To</h3>
                    <p className="font-bold text-slate-900 text-lg">{payment.companyName}</p>
                    <p className="text-slate-600 mt-1">{payment.fullName}</p>
                    <p className="text-slate-600">{payment.email}</p>
                    {payment.gstNumber && (
                      <p className="mt-2 font-mono text-xs bg-slate-100 text-slate-700 inline-block px-2 py-1 rounded border border-slate-200">
                        GST: {payment.gstNumber}
                      </p>
                    )}
                  </div>
                  <div className="sm:text-right max-w-xs">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center sm:justify-end gap-1.5"><MapPin className="w-3.5 h-3.5"/> Billing Address</h3>
                    <p className="text-slate-600">{payment.billingAddress}</p>
                    <p className="text-slate-600">{payment.city}, {payment.state} {payment.pincode}</p>
                    <p className="text-slate-600">{payment.country}</p>
                  </div>
                </div>

                {/* Payment Summary */}
                <div className="mb-10 rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="py-3 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Description</th>
                        <th className="py-3 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="py-4 px-4">
                          <p className="font-bold text-slate-900">{payment.planName} Plan</p>
                          <p className="text-sm text-slate-500 mt-0.5">Monthly Subscription</p>
                        </td>
                        <td className="py-4 px-4 text-right font-medium text-slate-900">{formatINR(payment.baseAmount)}</td>
                      </tr>
                      <tr className="bg-slate-50/50">
                        <td className="py-3 px-4 text-sm text-slate-600 text-right font-medium">Subtotal</td>
                        <td className="py-3 px-4 text-right font-medium text-slate-900">{formatINR(payment.baseAmount)}</td>
                      </tr>
                      <tr className="bg-slate-50/50">
                        <td className="py-3 px-4 text-sm text-slate-600 text-right font-medium">GST (18%)</td>
                        <td className="py-3 px-4 text-right font-medium text-slate-900">{formatINR(payment.gstAmount)}</td>
                      </tr>
                      <tr className="bg-slate-800 text-white">
                        <td className="py-4 px-4 font-bold text-right text-lg">Total Paid</td>
                        <td className="py-4 px-4 font-bold text-right text-xl">{formatINR(payment.totalAmount)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                
                {/* Two Column Layout for Details & Value */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                  {/* Plan Features */}
                  <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-5">
                    <h4 className="text-sm font-bold text-blue-900 mb-3 flex items-center gap-2"><Briefcase className="w-4 h-4 text-blue-600" /> Plan Included Features</h4>
                    <ul className="space-y-2">
                      {getPlanDetails(payment.planName).features.map((feature, i) => (
                        <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  {/* Business Value */}
                  <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-5">
                    <h4 className="text-sm font-bold text-emerald-900 mb-3 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-emerald-600" /> Business Value Summary</h4>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="bg-white p-3 rounded-lg border border-emerald-50 shadow-sm">
                        <p className="text-xs text-slate-500 font-medium mb-1">Est. Time Saved</p>
                        <p className="text-lg font-bold text-emerald-700 flex items-center gap-1"><Clock className="w-4 h-4" /> {getPlanDetails(payment.planName).value.hoursSaved}</p>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-emerald-50 shadow-sm">
                        <p className="text-xs text-slate-500 font-medium mb-1">Efficiency Gain</p>
                        <p className="text-lg font-bold text-emerald-700 flex items-center gap-1"><Zap className="w-4 h-4" /> {getPlanDetails(payment.planName).value.efficiency}</p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 bg-white p-2 rounded border border-emerald-50 italic">
                      *Estimates based on similar sized organizations in your industry.
                    </p>
                  </div>
                </div>

                {/* AI Insight */}
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5 mb-8 flex gap-4 items-start">
                  <div className="bg-indigo-100 p-2 rounded-lg shrink-0 mt-1">
                    <Brain className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-indigo-900 mb-1">AI Copilot Insight</h4>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {getPlanDetails(payment.planName).insight}
                    </p>
                  </div>
                </div>
                
              </div>
              
              {/* Footer */}
              <div className="bg-slate-50 px-8 py-5 border-t border-slate-200 text-center sm:text-left flex flex-col sm:flex-row justify-between items-center gap-4">
                <p className="text-xs text-slate-500 max-w-md">
                  This is a computer-generated document and requires no signature. For support, contact billing@saasnexus.com.
                </p>
                <div className="text-xs font-mono text-slate-400 bg-white px-3 py-1.5 rounded border border-slate-200">
                  TXN-{payment.orderId.split('_')[1] || payment.orderId} • PAID • SECURE
                </div>
              </div>
            </Card>

            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center print:hidden">
              <Button onClick={handleDownloadPDF} className="w-full sm:w-auto hover-elevate gap-2" size="lg">
                <Download className="w-4 h-4" /> Print / Save PDF Receipt
              </Button>
              <Link href="/">
                <Button variant="outline" className="w-full sm:w-auto hover-elevate gap-2" size="lg">
                  Return Home <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
