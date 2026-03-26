import { Button } from "@/components/ui/button";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import heroImage from "@assets/generated_images/saas_crm_hero_abstract_3d_composition.png";

export function Hero() {
  return (
    <section className="relative pt-16 pb-20 overflow-hidden bg-background">
      {/* Subtle Background Element */}
      <div className="absolute top-0 right-0 -z-10 w-[600px] h-[600px] bg-primary/3 rounded-full blur-3xl opacity-40 translate-x-1/4 -translate-y-1/3" />

      <div className="w-full px-4 md:px-6 lg:px-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          
          {/* Text Content */}
          <div className="space-y-6 animate-in slide-in-from-left-5 duration-700 fade-in">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-accent text-accent-foreground text-xs font-semibold border border-accent/20">
              ✨ AI-Powered Deal Scoring
            </div>
            
            <h1 className="text-5xl md:text-6xl font-semibold text-foreground leading-tight">
              Sell smarter, faster, together.
            </h1>
            
            <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
              India's #1 CRM platform trusted by thousands of sales teams. Automate your workflow, track every interaction, and grow faster.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link href="/sales-management">
                <a>
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-white font-medium h-11 px-6 shadow-sm transition-all hover:scale-105 w-full sm:w-auto" data-testid="button-hero-cta">
                    Explore Dashboard
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </a>
              </Link>
              <Button size="lg" variant="outline" className="text-base h-11 px-6 border-border hover:bg-muted transition-colors" data-testid="button-hero-demo">
                View Demo
              </Button>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
                <span>Free forever plan</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
                <span>14-day pro trial</span>
              </div>
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative animate-in slide-in-from-right-5 duration-1000 fade-in delay-200 hidden lg:block">
            <div className="relative z-10 rounded-sm overflow-hidden shadow-lg border border-border bg-white p-2">
              <img 
                src={heroImage} 
                alt="Sales Dashboard" 
                className="w-full h-auto transform transition-transform hover:scale-[1.02] duration-500"
              />
            </div>
            
            <div className="absolute -top-8 -right-8 w-40 h-40 bg-primary/5 rounded-full blur-3xl opacity-60" />
          </div>

        </div>
      </div>
    </section>
  );
}
