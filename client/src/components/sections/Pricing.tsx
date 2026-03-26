import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

const plans = [
  {
    name: "Free",
    price: "₹0",
    description: "Everything you need to get started.",
    features: [
      "Up to 1,000 contacts",
      "Basic CRM functionality",
      "Email tracking",
      "1 user",
      "Mobile app access"
    ],
    cta: "Get Started",
    popular: false
  },
  {
    name: "Starter",
    price: "₹3,500",
    period: "/month",
    description: "For growing sales teams.",
    features: [
      "Everything in Free",
      "Unlimited contacts",
      "Advanced automation",
      "Up to 5 users",
      "API access",
      "Priority email support"
    ],
    cta: "Start Free Trial",
    popular: true
  },
  {
    name: "Professional",
    price: "₹9,000",
    period: "/month",
    description: "For scaling enterprises.",
    features: [
      "Everything in Starter",
      "Unlimited users",
      "Advanced reporting",
      "Custom objects",
      "Predictive analytics",
      "24/7 phone support"
    ],
    cta: "Contact Sales",
    popular: false
  }
];

export function Pricing() {
  return (
    <section id="pricing" className="py-20 bg-background relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-primary/5 rounded-full blur-3xl opacity-30 -z-10" />

      <div className="w-full px-4 md:px-6 lg:px-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-semibold text-foreground mb-4">
            Simple, transparent pricing
          </h2>
          <p className="text-lg text-muted-foreground">
            Choose the perfect plan for your business. No hidden fees.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <Card key={index} className={`relative flex flex-col border-border transition-all duration-300 ${plan.popular ? 'ring-2 ring-primary shadow-lg scale-105 z-10' : 'hover:shadow-md'} bg-card`}>
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white px-3 py-1 rounded-sm text-xs font-semibold shadow-sm">
                  MOST POPULAR
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-xl font-semibold">{plan.name}</CardTitle>
                <p className="text-muted-foreground text-sm mt-2">{plan.description}</p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-semibold text-foreground">{plan.price}</span>
                  {plan.period && <span className="text-muted-foreground text-sm">{plan.period}</span>}
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <ul className="space-y-3">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button className={`w-full ${plan.popular ? 'bg-primary hover:bg-primary/90 text-white' : 'bg-muted text-foreground hover:bg-muted/80'}`}>
                  {plan.cta}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
