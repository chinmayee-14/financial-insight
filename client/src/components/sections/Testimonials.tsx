import { Card, CardContent } from "@/components/ui/card";
import { Star } from "lucide-react";

const testimonials = [
  {
    quote: "This CRM helped us increase our sales team's productivity by 40%. The automation features alone have saved us hundreds of hours per month.",
    author: "Raj Kumar",
    role: "VP of Sales, TechNova India",
    company: "technovaindia.com",
    rating: 5
  },
  {
    quote: "The reporting features give us real-time insights into our pipeline. We've improved our forecast accuracy significantly.",
    author: "Priya Sharma",
    role: "Sales Director, Global Solutions Ltd",
    company: "globalsol.co.in",
    rating: 5
  },
  {
    quote: "The integrations are seamless. We connected Gmail, Slack, and Zapier in minutes. Our team loves it.",
    author: "Vikram Patel",
    role: "Sales Manager, StartupHub India",
    company: "startuphub.io",
    rating: 5
  }
];

export function Testimonials() {
  return (
    <section className="py-20 bg-background">
      <div className="w-full px-4 md:px-6 lg:px-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl font-semibold text-foreground mb-4">
            Loved by sales teams across India
          </h2>
          <p className="text-lg text-muted-foreground">
            See what customers are saying about us.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="border-border bg-card hover:shadow-md transition-shadow" data-testid={`card-testimonial-${index}`}>
              <CardContent className="pt-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-foreground mb-6 leading-relaxed">"{testimonial.quote}"</p>
                <div className="border-t border-border pt-4">
                  <p className="font-semibold text-foreground text-sm">{testimonial.author}</p>
                  <p className="text-muted-foreground text-xs">{testimonial.role}</p>
                  <p className="text-muted-foreground text-xs mt-1">{testimonial.company}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
