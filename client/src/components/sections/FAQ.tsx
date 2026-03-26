import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "What is this CRM platform?",
    answer: "This is a comprehensive CRM platform designed to help sales teams manage leads, close deals, and automate their sales processes. It combines contact management, deal tracking, email automation, and advanced analytics in one platform."
  },
  {
    question: "How much does it cost?",
    answer: "We offer a free plan for up to 1,000 contacts, a Starter plan at ₹3,500/month, and a Professional plan at ₹9,000/month. All plans include a 14-day free trial of premium features."
  },
  {
    question: "Can I integrate with other tools?",
    answer: "Yes! We integrate with 1000+ apps including Gmail, Slack, Google Calendar, Zapier, Stripe, LinkedIn, and more. You can find all available integrations in our integrations marketplace."
  },
  {
    question: "What kind of support do you offer?",
    answer: "We offer email support on all plans, with priority support for Starter and Professional plans. Professional plan customers also get 24/7 phone support and a dedicated account manager."
  },
  {
    question: "Is my data secure?",
    answer: "Yes. We use enterprise-grade security including encryption, SOC 2 compliance, and regular security audits. Your data is always protected."
  },
  {
    question: "Can I import my existing CRM data?",
    answer: "Absolutely. We offer easy migration from HubSpot, Salesforce, Pipedrive, and other CRMs. Our migration team will guide you through the process."
  }
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-20 bg-background">
      <div className="w-full px-4 md:px-6 lg:px-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl font-semibold text-foreground mb-4">
            Frequently asked questions
          </h2>
          <p className="text-lg text-muted-foreground">
            Find answers to common questions about our platform.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-3">
          {faqs.map((faq, index) => (
            <Card key={index} className="border-border bg-card overflow-hidden" data-testid={`card-faq-${index}`}>
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full text-left p-6 hover:bg-muted/20 transition-colors flex items-center justify-between"
                data-testid={`button-faq-${index}`}
              >
                <h3 className="font-semibold text-foreground">{faq.question}</h3>
                <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${openIndex === index ? 'rotate-180' : ''}`} />
              </button>
              {openIndex === index && (
                <CardContent className="px-6 pb-6 bg-muted/20 border-t border-border">
                  <p className="text-muted-foreground leading-relaxed">{faq.answer}</p>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
