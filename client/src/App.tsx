import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/AppLayout";
import NotFound from "@/pages/not-found";
import SalesManagement from "@/pages/SalesManagement";
import Analysis from "@/modules/Analysis";
import Reporting from "@/pages/Reporting";
import Notifications from "@/pages/Notifications";
import Integrations from "@/pages/Integrations";
import DataImport from "@/pages/DataImport";
import MarketingSolutions from "@/pages/MarketingSolutions";
import SalesTools from "@/pages/SalesTools";
import DataQualityTools from "@/pages/DataQualityTools";
import AIAgents from "@/pages/AIAgents";
import ContactSalesPage from "@/pages/ContactSalesPage";
import PricingPage from "@/modules/pricing/pages/PricingPage";
import PaymentSuccess from "@/modules/pricing/pages/PaymentSuccess";
import PaymentFailed from "@/modules/pricing/pages/PaymentFailed";

import AICopilot from "@/pages/AICopilot";

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={() => <Redirect to="/sales-management" />} />
        <Route path="/contact-sales" component={ContactSalesPage} />
        <Route path="/sales-management" component={SalesManagement} />
        <Route path="/analysis" component={Analysis} />
        <Route path="/reporting" component={Reporting} />
        <Route path="/notifications" component={Notifications} />
        <Route path="/integrations" component={Integrations} />
        <Route path="/data-import" component={DataImport} />
        <Route path="/marketing-solutions" component={MarketingSolutions} />
        <Route path="/sales-tools" component={SalesTools} />
        <Route path="/data-quality" component={DataQualityTools} />
        <Route path="/ai-agents" component={AIAgents} />
        <Route path="/pricing" component={PricingPage} />
        <Route path="/dashboard/ai-copilot" component={AICopilot} />
        <Route path="/success/:id" component={PaymentSuccess} />
        <Route path="/failed/:id" component={PaymentFailed} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
