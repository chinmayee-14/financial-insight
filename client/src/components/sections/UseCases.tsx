import { Card, CardContent } from "@/components/ui/card";
import { Users, TrendingUp, Award, Zap } from "lucide-react";
import { Link } from "wouter";

const useCases = [
  {
    icon: Users,
    title: "For Sales Teams",
    description: "Streamline your sales process. Collaborate better. Close more deals.",
    link: "/sales-management"
  },
  {
    icon: TrendingUp,
    title: "For Sales Leaders",
    description: "Get complete visibility into pipeline, forecast accurately, and coach your team.",
    link: "/reporting"
  },
  {
    icon: Award,
    title: "For Sales Reps",
    description: "Work smarter with AI assistance, automation, and tools that actually save you time.",
    link: "/sales-management"
  },
  {
    icon: Zap,
    title: "For Enterprise",
    description: "Security, scale, and support built for large organizations with complex needs.",
    link: "/integrations"
  }
];

export function UseCases() {
  return (
    <section className="py-20 bg-background">
      <div className="w-full px-4 md:px-6 lg:px-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl font-semibold text-foreground mb-4">
            Built for every role in sales
          </h2>
          <p className="text-lg text-muted-foreground">
            Whether you're an individual contributor or managing a team of 100, our platform adapts to your needs.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {useCases.map((useCase, index) => (
            <Link key={index} href={useCase.link}>
              <a>
                <Card className="h-full hover:shadow-md transition-all border-border bg-card cursor-pointer group" data-testid={`card-usecase-${useCase.title.toLowerCase().replace(/ /g, '-')}`}>
                  <CardContent className="pt-6">
                    <div className="w-10 h-10 rounded-sm bg-accent/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <useCase.icon className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground mb-2">{useCase.title}</h3>
                    <p className="text-muted-foreground text-sm">{useCase.description}</p>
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
