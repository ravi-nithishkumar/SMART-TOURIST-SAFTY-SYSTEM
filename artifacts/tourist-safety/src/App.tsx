import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import { SosButton } from "@/components/sos-button";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Destinations from "@/pages/destinations";
import DestinationDetail from "@/pages/destination-detail";
import Alerts from "@/pages/alerts";
import Incidents from "@/pages/incidents";
import Emergency from "@/pages/emergency";
import Tips from "@/pages/tips";
import MapPage from "@/pages/map";
import Advisor from "@/pages/advisor";
import Checklist from "@/pages/checklist";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/destinations" component={Destinations} />
        <Route path="/destinations/:id" component={DestinationDetail} />
        <Route path="/alerts" component={Alerts} />
        <Route path="/incidents" component={Incidents} />
        <Route path="/emergency" component={Emergency} />
        <Route path="/tips" component={Tips} />
        <Route path="/map" component={MapPage} />
        <Route path="/advisor" component={Advisor} />
        <Route path="/checklist" component={Checklist} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
          <SosButton />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
