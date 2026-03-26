import { useRoute, Link } from "wouter";

import { usePayment } from "@/hooks/use-payments";
import { Button } from "@/components/ui/button";
import { XCircle, RefreshCcw, AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Failed() {
  const [, params] = useRoute("/failed/:id");
  const { data: payment, isLoading } = usePayment(params?.id || "");

  return (
    <div className="flex-1 w-full bg-background flex flex-col">
      <main className="flex-1 w-full px-4 md:px-6 lg:px-10 py-20 flex flex-col items-center justify-center text-center">
        {isLoading ? (
          <div className="w-full max-w-2xl space-y-6 animate-pulse">
            <Skeleton className="h-24 w-24 rounded-full mx-auto" />
            <Skeleton className="h-10 w-2/3 mx-auto" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
        ) : (
          <div className="animate-in fade-in zoom-in duration-500 w-full max-w-2xl">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-destructive/10 mb-8 ring-8 ring-destructive/5">
              <XCircle className="w-12 h-12 text-destructive" />
            </div>
            
            <h1 className="font-display text-4xl font-bold text-foreground mb-4">Payment Failed</h1>
            
            <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-6 mb-8 max-w-md mx-auto text-left flex gap-4 items-start">
              <AlertTriangle className="w-6 h-6 text-destructive shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-destructive mb-1">Transaction Declined</h3>
                <p className="text-sm text-foreground/80 mb-2">
                  We couldn't process your payment for the {payment?.planName || 'selected'} plan. Your account has not been charged.
                </p>
                {payment?.orderId && (
                  <p className="text-xs font-mono text-muted-foreground">Order Ref: {payment.orderId}</p>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/">
                <Button size="lg" className="w-full sm:w-auto hover-elevate gap-2">
                  <RefreshCcw className="w-4 h-4" /> Try Again
                </Button>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
