import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useLocation } from "wouter";
import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

export default function ContactSalesPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [, setLocation] = useLocation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1500);
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
                <main className="flex-grow flex items-center justify-center p-6">
          <div className="text-center space-y-6 max-w-md animate-in fade-in zoom-in duration-500">
            <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900">Request Received</h1>
            <p className="text-slate-600">Our enterprise team will reach out to you within the next 24 hours to discuss your custom needs.</p>
            <Button onClick={() => setLocation("/")} className="bg-slate-900 hover:bg-slate-800 text-white px-8">Return Home</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
            <main className="flex-grow pt-24 pb-12 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">Scale your sales with SalesFiesta Enterprise</h1>
            <p className="text-lg text-slate-600">Get custom integrations, advanced security, and dedicated support tailored to your organization's unique requirements.</p>
            
            <div className="space-y-4 pt-4">
              {["Unlimited Custom Objects", "Advanced Predictive Analytics", "Enterprise-grade Security", "24/7 Priority Phone Support"].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="bg-blue-600 rounded-full p-1">
                    <CheckCircle2 className="h-4 w-4 text-white" />
                  </div>
                  <span className="font-medium text-slate-700">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <Card className="shadow-xl border-slate-200">
            <CardHeader>
              <CardTitle>Contact Our Sales Team</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input id="firstName" required placeholder="John" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input id="lastName" required placeholder="Doe" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Work Email</Label>
                  <Input id="email" type="email" required placeholder="john@company.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company">Company Name</Label>
                  <Input id="company" required placeholder="Acme Inc." />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">How can we help?</Label>
                  <Textarea id="message" required placeholder="Tell us about your team's needs..." className="min-h-[100px]" />
                </div>
                <Button 
                  type="submit" 
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-6 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
                >
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Send className="h-4 w-4 mr-2" /> Send Message</>}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
