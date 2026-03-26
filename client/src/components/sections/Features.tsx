import { 
  Database, 
  Mail, 
  Phone, 
  Calendar, 
  Workflow, 
  BarChart3
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";

const features = [
  {
    title: "Sales Management",
    description: "Manage your pipeline and track deals. Monitor progress through each sales stage with real-time visibility.",
    icon: Database,
    href: "/sales-management"
  },
  {
    title: "Email Intelligence",
    description: "Track opens, clicks, and engagement. Use templates and sequences to automate outreach campaigns.",
    icon: Mail,
    href: "/sales-management"
  },
  {
    title: "VoIP Calling",
    description: "Make calls directly from your browser. Automatically record and log every conversation.",
    icon: Phone,
    href: "/sales-management"
  },
  {
    title: "Smart Scheduling",
    description: "Eliminate scheduling emails. Let prospects book meetings from a simple calendar link.",
    icon: Calendar,
    href: "/sales-management"
  },
  {
    title: "Workflow Automation",
    description: "Automate repetitive tasks. Set up intelligent workflows that save your team time every day.",
    icon: Workflow,
    href: "/integrations"
  },
  {
    title: "Advanced Analytics",
    description: "Visualize your pipeline. Get actionable insights into team performance and revenue forecasts.",
    icon: BarChart3,
    href: "/reporting"
  }
];

export function Features() {
  return (
    <section id="features" className="py-20 bg-muted/20">
      <div className="w-full px-4 md:px-6 lg:px-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-semibold text-foreground mb-4">
            Everything you need to close more deals
          </h2>
          <p className="text-lg text-muted-foreground">
            Built for modern sales teams. Intuitive. Powerful. Affordable.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Link key={index} href={feature.href}>
              <a>
                <Card className="group hover:shadow-md transition-all duration-300 border-border bg-card overflow-hidden cursor-pointer h-full" data-testid={`card-feature-${feature.title.toLowerCase().replace(/ /g, '-')}`}>
                  <CardHeader>
                    <div className="w-10 h-10 rounded-sm bg-accent/30 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                      <feature.icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-lg font-semibold">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </a>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
