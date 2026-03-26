import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { paymentFormSchema, type PaymentForm } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Lock, Shield, CreditCard, ChevronRight } from "lucide-react";
import { formatINR } from "@/lib/format";
import { useCreatePayment } from "@/hooks/use-payments";
import { motion, AnimatePresence } from "framer-motion";

interface BillingModalProps {
  isOpen: boolean;
  onClose: () => void;
  planName: "Starter" | "Professional";
  baseAmount: number;
}

export function BillingModal({ isOpen, onClose, planName, baseAmount }: BillingModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const { mutateAsync: createPayment } = useCreatePayment();
  
  const gstAmount = baseAmount * 0.18;
  const totalAmount = baseAmount + gstAmount;

  const form = useForm<PaymentForm>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      planName,
      fullName: "",
      email: "",
      phone: "",
      companyName: "",
      billingAddress: "",
      city: "",
      state: "",
      pincode: "",
      country: "India",
      gstNumber: "",
    },
  });

  const onSubmit = async (data: PaymentForm) => {
    setIsProcessing(true);
    // Simulate secure payment processing delay for UX
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    try {
      await createPayment(data);
      // Let the mutation handle the redirect
    } catch (error) {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!isProcessing) onClose();
    }}>
      <DialogContent className="max-w-4xl p-0 overflow-hidden bg-background border-none shadow-2xl rounded-2xl">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_320px]">
          
          {/* Left Form Column */}
          <div className="p-6 sm:p-8 max-h-[85vh] overflow-y-auto">
            <DialogHeader className="mb-6 text-left">
              <DialogTitle className="font-display text-2xl">Billing Details</DialogTitle>
              <DialogDescription>
                Enter your company and billing information to complete your purchase.
              </DialogDescription>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Contact Info</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField control={form.control} name="fullName" render={({ field }) => (
                      <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="Jane Doe" {...field} disabled={isProcessing}/></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="email" render={({ field }) => (
                      <FormItem><FormLabel>Work Email</FormLabel><FormControl><Input placeholder="jane@company.com" type="email" {...field} disabled={isProcessing}/></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField control={form.control} name="phone" render={({ field }) => (
                      <FormItem><FormLabel>Phone Number</FormLabel><FormControl><Input placeholder="+91 98765 43210" {...field} disabled={isProcessing}/></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="companyName" render={({ field }) => (
                      <FormItem><FormLabel>Company Name</FormLabel><FormControl><Input placeholder="Acme Corp" {...field} disabled={isProcessing}/></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-border">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Billing Address</h3>
                  <FormField control={form.control} name="billingAddress" render={({ field }) => (
                    <FormItem><FormLabel>Street Address</FormLabel><FormControl><Input placeholder="123 Business Park" {...field} disabled={isProcessing}/></FormControl><FormMessage /></FormItem>
                  )} />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="city" render={({ field }) => (
                      <FormItem><FormLabel>City</FormLabel><FormControl><Input placeholder="Bengaluru" {...field} disabled={isProcessing}/></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="state" render={({ field }) => (
                      <FormItem><FormLabel>State</FormLabel><FormControl><Input placeholder="Karnataka" {...field} disabled={isProcessing}/></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="pincode" render={({ field }) => (
                      <FormItem><FormLabel>Pincode</FormLabel><FormControl><Input placeholder="560001" {...field} disabled={isProcessing}/></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="country" render={({ field }) => (
                      <FormItem><FormLabel>Country</FormLabel><FormControl><Input {...field} disabled={isProcessing}/></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                  <FormField control={form.control} name="gstNumber" render={({ field }) => (
                    <FormItem><FormLabel>GST Number (Optional)</FormLabel><FormControl><Input placeholder="29XXXXX0000X1Z5" className="uppercase" {...field} disabled={isProcessing}/></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
              </form>
            </Form>
          </div>

          {/* Right Summary Column */}
          <div className="bg-secondary/50 p-6 sm:p-8 flex flex-col justify-between border-t md:border-t-0 md:border-l border-border relative overflow-hidden">
            <AnimatePresence>
              {isProcessing && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-primary/95 backdrop-blur-sm z-10 flex flex-col items-center justify-center text-primary-foreground p-6 text-center"
                >
                  <div className="spinner mb-6" />
                  <h3 className="font-display font-bold text-xl mb-2">Processing Payment</h3>
                  <p className="text-primary-foreground/80 text-sm">Please do not close this window or click back.</p>
                  <div className="mt-8 flex items-center gap-2 text-xs text-primary-foreground/60 bg-black/10 px-3 py-1.5 rounded-full">
                    <Lock className="w-3 h-3" />
                    <span>256-bit SSL Encrypted</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <h3 className="font-display font-bold text-lg mb-6">Order Summary</h3>
              <div className="bg-background rounded-xl p-5 shadow-sm border border-border space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-foreground">{planName} Plan</p>
                    <p className="text-xs text-muted-foreground">Billed Monthly</p>
                  </div>
                  <span className="font-medium">{formatINR(baseAmount)}</span>
                </div>
                
                <div className="h-px bg-border w-full" />
                
                <div className="flex justify-between items-center text-sm text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatINR(baseAmount)}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-muted-foreground">
                  <span>GST (18%)</span>
                  <span>{formatINR(gstAmount)}</span>
                </div>
                
                <div className="h-px bg-border w-full" />
                
                <div className="flex justify-between items-center">
                  <span className="font-bold text-foreground">Total Payable</span>
                  <span className="font-bold text-xl text-primary">{formatINR(totalAmount)}</span>
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <Button 
                className="w-full h-12 text-base font-semibold shadow-md shadow-primary/20 transition-all hover:-translate-y-0.5" 
                onClick={form.handleSubmit(onSubmit)}
                disabled={isProcessing}
              >
                {isProcessing ? "Processing..." : `Pay ${formatINR(totalAmount)}`}
                {!isProcessing && <ChevronRight className="w-4 h-4 ml-1" />}
              </Button>
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Shield className="w-3.5 h-3.5" />
                <span>Powered by SecureBill Gateway</span>
              </div>
            </div>
          </div>

        </div>
      </DialogContent>
    </Dialog>
  );
}
