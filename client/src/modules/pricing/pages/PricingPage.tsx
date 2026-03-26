import { useState } from "react";
import { BillingModal } from "@/modules/pricing/components/BillingModal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckCircle2, Zap } from "lucide-react";
import { formatINR } from "@/lib/format";
import { motion } from "framer-motion";

const PLANS = {
  Starter: {
    price: 1690,
    features: [
      "Up to 5 team members",
      "100 invoices per month",
      "Basic reporting dashboard",
      "Email support",
    ],
    popular: true,
  },
  Professional: {
    price: 4870,
    features: [
      "Unlimited team members",
      "Unlimited invoices",
      "Advanced analytics & exports",
      "24/7 Priority support",
      "Custom branding",
    ],
    popular: false,
  },
};

export default function PricingPage() {
  const [selectedPlan, setSelectedPlan] = useState<{name: "Starter" | "Professional", price: number} | null>(null);

  return (
    <div className="flex-1 w-full bg-background selection:bg-primary/10 flex flex-col">
      <main className="flex-1 w-full px-4 md:px-6 lg:px-10 py-16 sm:py-24 flex flex-col items-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6">
            <Zap className="w-4 h-4" />
            <span>Simple, transparent pricing</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-6">
            Scale your business with <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-indigo-400">confidence</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Choose the perfect plan for your billing needs. No hidden fees, cancel anytime. All plans include secure GST-compliant invoicing.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl mx-auto">
          {/* Starter Plan */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Card className="relative h-full p-8 flex flex-col border-border/50 hover:shadow-xl hover:border-primary/30 transition-all duration-300">
              {PLANS.Starter.popular && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-1 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground text-xs font-bold uppercase tracking-widest rounded-full shadow-sm">
                  Most Popular
                </div>
              )}
              <div className="mb-6">
                <h3 className="font-display text-2xl font-bold mb-2">Beginner</h3>
                <p className="text-muted-foreground text-sm">Perfect for small teams and startups.</p>
              </div>
              <div className="mb-8">
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-4xl font-extrabold">{formatINR(PLANS.Starter.price)}</span>
                  <span className="text-muted-foreground font-medium">/mo</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">+ 18% GST applicable</p>
              </div>
              
              <ul className="space-y-4 mb-8 flex-1">
                {PLANS.Starter.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                    <span className="text-sm text-foreground/80">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Button 
                onClick={() => setSelectedPlan({ name: "Starter", price: PLANS.Starter.price })}
                className="w-full py-6 text-base font-semibold bg-primary hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20 transition-all"
              >
                Pay Now
              </Button>
            </Card>
          </motion.div>

          {/* Professional Plan */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card className="relative h-full p-8 flex flex-col bg-secondary/30 border-border/50 hover:shadow-xl transition-all duration-300">
              <div className="mb-6">
                <h3 className="font-display text-2xl font-bold mb-2 text-foreground">Professional</h3>
                <p className="text-muted-foreground text-sm">For growing businesses needing power.</p>
              </div>
              <div className="mb-8">
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-4xl font-extrabold">{formatINR(PLANS.Professional.price)}</span>
                  <span className="text-muted-foreground font-medium">/mo</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">+ 18% GST applicable</p>
              </div>
              
              <ul className="space-y-4 mb-8 flex-1">
                {PLANS.Professional.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-foreground/70 shrink-0" />
                    <span className="text-sm text-foreground/80">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Button 
                variant="outline"
                onClick={() => setSelectedPlan({ name: "Professional", price: PLANS.Professional.price })}
                className="w-full py-6 text-base font-semibold border-2 hover:bg-secondary transition-all"
              >
                Select Professional
              </Button>
            </Card>
          </motion.div>
        </div>
      </main>
      {selectedPlan && (
        <BillingModal 
          isOpen={!!selectedPlan} 
          onClose={() => setSelectedPlan(null)} 
          planName={selectedPlan.name}
          baseAmount={selectedPlan.price}
        />
      )}
    </div>
  );
}
