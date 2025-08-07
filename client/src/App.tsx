import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Services from "@/pages/services";
import Providers from "@/pages/providers";
import BillingPeriods from "@/pages/billing-periods";
import Meters from "@/pages/meters";
import MeterReadings from "@/pages/meter-readings";
import Tariffs from "@/pages/tariffs";
import Payments from "@/pages/payments";
import Invoices from "@/pages/invoices";
import { Sidebar } from "@/components/layout/sidebar";

function Router() {
  return (
    <div className="flex h-screen bg-secondary-100">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/services" component={Services} />
          <Route path="/providers" component={Providers} />
          <Route path="/billing-periods" component={BillingPeriods} />
          <Route path="/meters" component={Meters} />
          <Route path="/meter-readings" component={MeterReadings} />
          <Route path="/tariffs" component={Tariffs} />
          <Route path="/payments" component={Payments} />
          <Route path="/invoices" component={Invoices} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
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
