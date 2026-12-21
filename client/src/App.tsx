// Your imports remain the same
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { lazy, Suspense } from "react";
const Home = lazy(() => import("@/pages/Home"));
const Products = lazy(() => import("@/pages/Products"));
const About = lazy(() => import("@/pages/About"));
const NewContact = lazy(() => import("@/pages/NewContact"));
const TermsOfService = lazy(() => import("@/pages/TermsOfService"));
const PrivacyPolicy = lazy(() => import("@/pages/PrivacyPolicy"));
import NotFound from "@/pages/not-found";
import { useEffect } from "react";
import { initLenis } from "./lib/lenis";
import { validateApiConfig } from "./lib/apiConfig";
// import Preloader from "@/components/Preloader";
import { ParticleBackground } from "@/components/ParticleBackground";
import { createRoot } from "react-dom/client";
import "./index.css";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/products" component={Products} />
      <Route path="/about" component={About} />
      <Route path="/contact" component={NewContact} />
      <Route path="/terms" component={TermsOfService} />
      <Route path="/privacy" component={PrivacyPolicy} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    initLenis();
    validateApiConfig();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ParticleBackground />
      {/* Content sits in its own stacking context above the particle canvas
          (canvas is fixed at z-index -1 and fades out below the hero). */}
      <main className="relative z-0 isolate overflow-x-clip w-full bg-transparent">
        <ThemeProvider defaultTheme="light" storageKey="xyz-ui-theme">
          <TooltipProvider>
            <Toaster />
            {/* <Preloader /> */}
            <Suspense fallback={null}>
              <Router />
            </Suspense>
          </TooltipProvider>
        </ThemeProvider>
      </main>
    </QueryClientProvider>
  );
}

export default App;

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(<App />);
}