import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useLocation } from "wouter";
import { 
  Check, ArrowLeft, Loader2, CreditCard, ShieldCheck, 
  Building2, Mail, Phone, MapPin, Tag, Smartphone, Landmark, Wallet
} from "lucide-react";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

export default function CheckoutPage() {
  const [location, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [isCouponApplied, setIsCouponApplied] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const { toast } = useToast();
  
  const searchParams = new URLSearchParams(window.location.search);
  const plan = searchParams.get("plan") || "starter";
  const billing = searchParams.get("billing") || "monthly";
  
  const planDetails = {
    free: { name: "Free", basePrice: 0 },
    starter: { name: "Starter", basePrice: 3500 },
    professional: { name: "Professional", basePrice: 9000 }
  };

  const currentPlan = planDetails[plan as keyof typeof planDetails] || planDetails.starter;
  const subtotal = billing === "yearly" ? currentPlan.basePrice * 12 * 0.8 : currentPlan.basePrice;
  const discount = isCouponApplied ? subtotal * 0.1 : 0;
  const tax = (subtotal - discount) * 0.18;
  const total = subtotal - discount + tax;

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLocation(`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`);
    }
  }, [setLocation]);

  const handleApplyCoupon = () => {
    if (coupon.toUpperCase() === "SAVE10") {
      setIsCouponApplied(true);
      toast({ title: "Coupon Applied", description: "10% discount has been added to your order." });
    } else {
      toast({ title: "Invalid Coupon", description: "This coupon code does not exist.", variant: "destructive" });
    }
  };

  const handlePayment = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast({ 
        title: "Subscription Activated", 
        description: `Welcome to the ${currentPlan.name} plan! Your workspace is ready.` 
      });
      setLocation("/payment-success?payment_id=pay_" + Math.random().toString(36).substr(2, 9));
    }, 2500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50">
            <main className="flex-grow pt-24 pb-12 px-6">
        <div className="max-w-5xl mx-auto">
          <Button variant="ghost" onClick={() => window.history.back()} className="mb-8 gap-2 text-slate-500 hover:text-slate-900">
            <ArrowLeft className="h-4 w-4" /> Back to Pricing
          </Button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-slate-200 shadow-sm overflow-hidden">
                <CardHeader className="bg-slate-50/50 border-b">
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-blue-600" />
                    Billing Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Company Name</label>
                      <Input placeholder="SalesFiesta Inc." className="rounded-xl" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">GST Number (Optional)</label>
                      <Input placeholder="27AAACR1234A1Z1" className="rounded-xl" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Billing Address</label>
                    <Input placeholder="123 Business Park, Mumbai, India" className="rounded-xl" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-200 shadow-sm overflow-hidden">
                <CardHeader className="bg-slate-50/50 border-b">
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-blue-600" />
                    Payment Method
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { id: 'card', icon: CreditCard, label: 'Card' },
                      { id: 'upi', icon: Smartphone, label: 'UPI' },
                      { id: 'net', icon: Landmark, label: 'Banking' },
                      { id: 'wallet', icon: Wallet, label: 'Wallets' }
                    ].map((method) => (
                      <button 
                        key={method.id}
                        onClick={() => setPaymentMethod(method.id)}
                        className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${paymentMethod === method.id ? 'border-blue-500 bg-blue-50/50 text-blue-700' : 'border-slate-100 bg-white text-slate-400 hover:border-slate-200'}`}
                      >
                        <method.icon className="w-6 h-6" />
                        <span className="text-xs font-bold uppercase tracking-wider">{method.label}</span>
                      </button>
                    ))}
                  </div>

                  {paymentMethod === 'card' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Card Details</label>
                        <div className="relative">
                          <Input placeholder="0000 0000 0000 0000" className="rounded-xl pl-12" />
                          <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <Input placeholder="MM / YY" className="rounded-xl" />
                        <Input placeholder="CVV" type="password" className="rounded-xl" />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <Card className="sticky top-24 border-blue-100 shadow-xl shadow-blue-500/5 bg-white">
                <CardHeader className="border-b bg-blue-50/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <Badge className="bg-blue-600 mb-1">{currentPlan.name}</Badge>
                      <CardTitle className="text-lg">Order Summary</CardTitle>
                    </div>
                    <Badge variant="outline" className="capitalize">{billing}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Subtotal</span>
                      <span className="font-semibold">₹{subtotal.toLocaleString()}</span>
                    </div>
                    {isCouponApplied && (
                      <div className="flex justify-between text-sm text-emerald-600 font-medium">
                        <span className="flex items-center gap-1"><Tag className="w-3 h-3" /> Discount (10%)</span>
                        <span>-₹{discount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">GST (18%)</span>
                      <span className="font-semibold">₹{tax.toLocaleString()}</span>
                    </div>
                    <div className="pt-3 border-t flex justify-between items-center">
                      <span className="font-bold text-slate-900">Total Due Today</span>
                      <span className="text-2xl font-black text-blue-600">₹{total.toLocaleString()}</span>
                    </div>
                  </div>

                  {!isCouponApplied && (
                    <div className="flex gap-2">
                      <Input 
                        placeholder="Coupon: SAVE10" 
                        className="h-9 rounded-lg" 
                        value={coupon}
                        onChange={(e) => setCoupon(e.target.value)}
                      />
                      <Button variant="secondary" size="sm" onClick={handleApplyCoupon} className="h-9">Apply</Button>
                    </div>
                  )}

                  <div className="space-y-4">
                    <Button 
                      onClick={handlePayment}
                      disabled={loading}
                      className="w-full h-14 bg-slate-900 hover:bg-black text-white font-bold rounded-xl shadow-lg transition-transform active:scale-95"
                    >
                      {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Secure Checkout"}
                    </Button>
                    
                    <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400 font-medium uppercase tracking-widest">
                      <ShieldCheck className="w-3 h-3 text-emerald-500" />
                      SSL Secure 256-bit Encryption
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
