import { useQuery, useMutation } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { PaymentForm } from "@shared/schema";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export function useCreatePayment() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: PaymentForm) => {
      // Mocking the backend response since we are in mockup mode
      // and cannot create real backend endpoints
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            paymentId: `pay_${Math.random().toString(36).substring(7)}`,
            orderId: `ord_${Math.random().toString(36).substring(7)}`,
            receiptId: `rec_${Math.random().toString(36).substring(7)}`,
            baseAmount: data.planName === "Starter" ? 3500 : 9000,
            gstAmount: (data.planName === "Starter" ? 3500 : 9000) * 0.18,
            totalAmount: (data.planName === "Starter" ? 3500 : 9000) * 1.18,
            paymentStatus: "success",
            createdAt: new Date().toISOString(),
            ...data
          });
        }, 1500);
      });
    },
    onSuccess: (data: any) => {
      if (data.paymentStatus === "success") {
        // Store in localStorage to mock fetching it later
        localStorage.setItem(`payment_${data.paymentId}`, JSON.stringify(data));
        setLocation(`/success/${data.paymentId}`);
      } else {
        setLocation(`/failed/${data.paymentId}`);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Payment Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function usePayment(id: string) {
  return useQuery({
    queryKey: [api.payments.get.path, id],
    queryFn: async () => {
      // Mock fetching from localStorage instead of backend
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const data = localStorage.getItem(`payment_${id}`);
          if (data) {
            resolve(JSON.parse(data));
          } else {
            // Provide a fallback mock data so the UI doesn't crash if refreshed
            resolve({
              paymentId: id,
              orderId: `ord_${Math.random().toString(36).substring(7)}`,
              receiptId: `rec_${Math.random().toString(36).substring(7)}`,
              planName: "Professional",
              baseAmount: 9000,
              gstAmount: 1620,
              totalAmount: 10620,
              companyName: "Mock Company Ltd",
              fullName: "John Doe",
              email: "john@example.com",
              billingAddress: "123 Business Road",
              city: "Tech City",
              state: "Innovation State",
              pincode: "123456",
              country: "India",
              paymentStatus: "success",
              createdAt: new Date().toISOString()
            });
          }
        }, 800);
      });
    },
    enabled: !!id,
  });
}
