import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const integrations = [
  { name: "Gmail", emoji: "📧" },
  { name: "Slack", emoji: "💬" },
  { name: "Google Calendar", emoji: "📅" },
  { name: "Zapier", emoji: "⚡" },
  { name: "Stripe", emoji: "💳" },
  { name: "LinkedIn", emoji: "👔" },
];

export function IntegrationShowcase() {
  return (
    <section className="py-20 bg-muted/20">
      <div className="w-full px-4 md:px-6 lg:px-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl font-semibold text-foreground mb-4">
            Works with the tools you love
          </h2>
          <p className="text-lg text-muted-foreground">
            Connect to 1000+ apps and automate your entire sales workflow.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {integrations.map((app, index) => (
            <Card key={index} className="border-border bg-card hover:shadow-md transition-all cursor-pointer" data-testid={`card-integration-showcase-${app.name.toLowerCase().replace(/ /g, '-')}`}>
              <CardContent className="pt-6 text-center">
                <p className="text-3xl mb-2">{app.emoji}</p>
                <p className="text-xs font-medium text-foreground">{app.name}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center">
          <Link href="/integrations">
            <a>
              <Button variant="outline" className="font-medium" data-testid="button-view-all-integrations">
                View all integrations
              </Button>
            </a>
          </Link>
        </div>
      </div>
    </section>
  );
}
