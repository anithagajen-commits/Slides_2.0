import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import CreatePresentation from "./pages/CreatePresentation";
import PresentationsList from "./pages/PresentationsList";
import PresentationEditor from "./pages/PresentationEditor";
import SharePresentation from "./pages/SharePresentation";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/create"} component={CreatePresentation} />
      <Route path={"/presentations"} component={PresentationsList} />
      <Route path={"/presentations/:id"} component={PresentationEditor} />
      <Route path={"/presentations/:id/share"} component={SharePresentation} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
