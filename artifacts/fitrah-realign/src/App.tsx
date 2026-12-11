import { type ReactNode, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import Home from '@/pages/Home';
import Recognise from '@/pages/Recognise';
import Release from '@/pages/Release';
import Realign from '@/pages/Realign';
import Rise from '@/pages/Rise';
import Planted from '@/pages/Planted';
import { Shell } from '@/components/Shell';
import { ThemeProvider } from '@/lib/theme';
import { Route, Switch, useLocation, useParams, Router as WouterRouter } from 'wouter';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } });

function LegacyPlantRedirect() {
  const { journeyId = '' } = useParams();
  const [, navigate] = useLocation();
  useEffect(() => {
    navigate(journeyId ? `/?open=${encodeURIComponent(journeyId)}` : '/', { replace: true });
  }, [journeyId, navigate]);
  return null;
}

function Router() {
  const [location] = useLocation();
  return (
    <Shell>
      <RoutedErrorBoundary>
        <Switch key={location}>
          <Route path="/" component={Home} />
          <Route path="/journey/:journeyId/recognise" component={Recognise} />
          <Route path="/journey/:journeyId/release" component={Release} />
          <Route path="/journey/:journeyId/realign" component={Realign} />
          <Route path="/journey/:journeyId/rise" component={Rise} />
          <Route path="/journey/:journeyId/planted" component={Planted} />
          <Route path="/plant/:journeyId" component={LegacyPlantRedirect} />
          <Route component={NotFound} />
        </Switch>
      </RoutedErrorBoundary>
    </Shell>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
