import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowLeft, Link2, Check, Settings } from "lucide-react";
import { useState } from "react";

export default function Integrations() {
  const [connectedApps, setConnectedApps] = useState(["gmail", "slack", "zapier", "calendar"]);

  const availableIntegrations = [
    {
      name: "Gmail",
      icon: "📧",
      description: "Sync emails and track all your correspondence",
      category: "Email",
      connected: connectedApps.includes("gmail")
    },
    {
      name: "Slack",
      icon: "💬",
      description: "Get deal notifications and updates in Slack",
      category: "Communication",
      connected: connectedApps.includes("slack")
    },
    {
      name: "Zapier",
      icon: "⚡",
      description: "Automate workflows with 1000+ apps",
      category: "Automation",
      connected: connectedApps.includes("zapier")
    },
    {
      name: "Google Calendar",
      icon: "📅",
      description: "Sync meetings and manage your schedule",
      category: "Calendar",
      connected: connectedApps.includes("calendar")
    },
    {
      name: "Stripe",
      icon: "💳",
      description: "Sync payments and invoicing data",
      category: "Payment",
      connected: false
    },
    {
      name: "HubSpot",
      icon: "🔄",
      description: "Migrate and sync CRM data",
      category: "CRM",
      connected: false
    },
    {
      name: "Salesforce",
      icon: "☁️",
      description: "Bi-directional sync with Salesforce",
      category: "CRM",
      connected: false
    },
    {
      name: "LinkedIn",
      icon: "👔",
      description: "Import leads from LinkedIn",
      category: "Social",
      connected: false
    }
  ];

  const toggleConnection = (name: string) => {
    if (connectedApps.includes(name.toLowerCase())) {
      setConnectedApps(connectedApps.filter(app => app !== name.toLowerCase()));
    } else {
      setConnectedApps([...connectedApps, name.toLowerCase()]);
    }
  };

  const categories = Array.from(new Set(availableIntegrations.map(app => app.category)));

  return (
    <div className="min-h-screen flex flex-col bg-background">
            <main className="flex-grow w-full px-4 md:px-6 lg:px-10 py-12">
        <div className="mb-8">
          <Link href="/">
            <a className="flex items-center gap-2 text-primary hover:text-primary/80 mb-6 font-semibold transition-colors">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </a>
          </Link>
          <h1 className="text-4xl font-heading font-bold mb-2">Integrations</h1>
          <p className="text-lg text-muted-foreground">Connect your favorite tools and apps to SalesFiesta</p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-12">
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-4xl font-bold text-primary">{connectedApps.length}</p>
                <p className="text-muted-foreground text-sm mt-2">Apps Connected</p>
              </div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-4xl font-bold text-secondary">{availableIntegrations.length}</p>
                <p className="text-muted-foreground text-sm mt-2">Available Integrations</p>
              </div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-4xl font-bold text-green-500">1000+</p>
                <p className="text-muted-foreground text-sm mt-2">Via Zapier</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Integrations by Category */}
        {categories.map(category => (
          <div key={category} className="mb-12">
            <h2 className="text-2xl font-heading font-bold mb-6">{category}</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {availableIntegrations
                .filter(app => app.category === category)
                .map((app, i) => (
                  <Card key={i} className={`hover:shadow-lg transition-all ${app.connected ? 'border-green-500/50 bg-green-50/30' : ''}`} data-testid={`card-integration-${app.name.toLowerCase()}`}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className="text-4xl">{app.icon}</div>
                          <div>
                            <h3 className="font-semibold text-foreground">{app.name}</h3>
                            <p className="text-muted-foreground text-sm mt-1">{app.description}</p>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 flex gap-2">
                        {app.connected ? (
                          <>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="flex items-center gap-2 text-green-600 hover:bg-green-50"
                              data-testid={`button-connected-${app.name.toLowerCase()}`}
                            >
                              <Check className="h-4 w-4" />
                              Connected
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => toggleConnection(app.name)}
                              data-testid={`button-disconnect-${app.name.toLowerCase()}`}
                            >
                              Disconnect
                            </Button>
                          </>
                        ) : (
                          <Button 
                            size="sm" 
                            className="bg-primary hover:bg-primary/90 text-white w-full"
                            onClick={() => toggleConnection(app.name)}
                            data-testid={`button-connect-${app.name.toLowerCase()}`}
                          >
                            <Link2 className="h-4 w-4 mr-2" />
                            Connect
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </div>
        ))}

        {/* Custom Integration */}
        <Card className="bg-primary/5 border border-primary/20">
          <CardHeader>
            <CardTitle>Custom Integration</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">Don't see what you're looking for? Build a custom integration using our API</p>
            <Button className="bg-primary hover:bg-primary/90 text-white" data-testid="button-api-docs">
              View API Documentation
            </Button>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
