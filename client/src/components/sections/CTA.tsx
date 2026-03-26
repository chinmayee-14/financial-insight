import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";

export function CTA() {
  return (
    <section className="py-20 bg-primary text-primary-foreground relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -z-10" />

      <div className="w-full px-4 md:px-6 lg:px-10 text-center">
        <h2 className="text-4xl md:text-5xl font-semibold mb-6 max-w-3xl mx-auto">
          Ready to close more deals?
        </h2>
        <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
          Start with a free account today. No credit card required. Upgrade anytime.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/sales-management">
            <a>
              <Button 
                size="lg" 
                className="bg-white text-primary hover:bg-white/90 font-semibold h-12 px-8 gap-2" 
                data-testid="button-cta-primary"
              >
                Start Free
                <ArrowRight className="h-5 w-5" />
              </Button>
            </a>
          </Link>
          <Button 
            size="lg" 
            variant="outline" 
            className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10 font-semibold h-12 px-8"
            data-testid="button-cta-secondary"
          >
            Schedule Demo
          </Button>
        </div>

        <p className="text-sm opacity-75 mt-6">
          ✓ 14-day free pro trial • ✓ No credit card required • ✓ Easy setup
        </p>
      </div>
    </section>
  );
}
