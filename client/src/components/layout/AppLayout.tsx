import { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { useLocation } from "wouter";

export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  
  // Define routes that shouldn't have the global navbar if needed
  const isFullScreenCopilot = location === '/dashboard/ai-copilot';
  
  if (isFullScreenCopilot) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50">
      <Navbar />
      <div className="flex-grow flex flex-col w-full">
        {children}
      </div>
    </div>
  );
}
