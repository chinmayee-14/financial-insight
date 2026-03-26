const fs = require('fs');

let content = fs.readFileSync('client/src/modules/pricing/pages/PaymentSuccess.tsx', 'utf8');

// Update imports
content = content.replace(
  /import { CheckCircle, Download, ArrowRight, Building2, MapPin, ReceiptText } from "lucide-react";/,
  `import { CheckCircle, Download, ArrowRight, Building2, MapPin, ReceiptText, Brain, Briefcase, Zap, Clock, TrendingUp } from "lucide-react";`
);

// Add plan details function and handleDownloadPDF
const oldReturn = `  return (
    <div className="flex-1 w-full bg-background flex flex-col">`;

const newReturn = `  // Mock plan details for the receipt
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
    <div className="flex-1 w-full bg-background flex flex-col">`;

content = content.replace(oldReturn, newReturn);

// Update Receipt Card UI
const oldReceipt = `<Card className="bg-card p-0 overflow-hidden shadow-xl border-border/60">
              <div className="bg-secondary/50 px-6 py-4 border-b border-border flex justify-between items-center">
                <div className="flex items-center gap-2 text-foreground/80">
                  <ReceiptText className="w-5 h-5" />
                  <span className="font-semibold text-sm tracking-wide">RECEIPT DETAILS</span>
                </div>
                <span className="text-xs font-mono text-muted-foreground">ID: {payment.receiptId}</span>
              </div>
              
              <div className="p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row justify-between mb-8 pb-8 border-b border-border gap-6">
                  <div>
                    <h3 className="text-sm text-muted-foreground mb-1 flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5"/> Billed To</h3>
                    <p className="font-semibold text-foreground">{payment.companyName}</p>
                    <p className="text-sm text-foreground/80">{payment.fullName}</p>
                    <p className="text-sm text-foreground/80">{payment.email}</p>
                    {payment.gstNumber && (
                      <p className="text-sm text-foreground/80 mt-1 font-mono text-xs bg-muted inline-block px-1.5 py-0.5 rounded">
                        GST: {payment.gstNumber}
                      </p>
                    )}
                  </div>
                  <div className="sm:text-right">
                    <h3 className="text-sm text-muted-foreground mb-1 flex items-center sm:justify-end gap-1.5"><MapPin className="w-3.5 h-3.5"/> Address</h3>
                    <p className="text-sm text-foreground/80">{payment.billingAddress}</p>
                    <p className="text-sm text-foreground/80">{payment.city}, {payment.state} {payment.pincode}</p>
                    <p className="text-sm text-foreground/80">{payment.country}</p>
                  </div>
                </div>

                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-center">
                    <span className="text-foreground/80">{payment.planName} Plan (Monthly)</span>
                    <span className="font-medium">{formatINR(payment.baseAmount)}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm text-muted-foreground">
                    <span>GST (18%)</span>
                    <span>{formatINR(payment.gstAmount)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-border mt-4">
                    <span className="font-bold text-foreground">Total Paid</span>
                    <span className="font-display font-bold text-2xl text-primary">{formatINR(payment.totalAmount)}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-xs text-muted-foreground pt-4 bg-muted/30 p-3 rounded-lg">
                  <span>Paid on: {format(new Date(payment.createdAt), 'MMM dd, yyyy HH:mm')}</span>
                  <span>Order: {payment.orderId}</span>
                </div>
              </div>
            </Card>

            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              <a href={\`/api/download-receipt/\${payment.receiptId}\`} download>
                <Button className="w-full sm:w-auto hover-elevate gap-2" size="lg">
                  <Download className="w-4 h-4" /> Download Receipt
                </Button>
              </a>
              <Link href="/">
                <Button variant="outline" className="w-full sm:w-auto hover-elevate gap-2" size="lg">
                  Return Home <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>`;

const newReceipt = `{/* PDF Receipt Container */}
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
            </div>`;

content = content.replace(oldReceipt, newReceipt);

fs.writeFileSync('client/src/modules/pricing/pages/PaymentSuccess.tsx', content);
