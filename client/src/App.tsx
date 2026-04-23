import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Search from "./pages/Search";
import ShowDetail from "./pages/ShowDetail";
import PerformerDashboard from "./pages/PerformerDashboard";
import PerformerSignIn from "./pages/PerformerSignIn";
import AdminSignIn from "./pages/AdminSignIn";
import AdminDashboard from "./pages/AdminDashboard";
import PerformerProfile from "./pages/PerformerProfile";
import RegisterWithVerification from "./pages/RegisterWithVerification";
import AccountRecovery from "./pages/AccountRecovery";
import CategoryPage from "./pages/CategoryPage";
import { CategoryLanding } from "./pages/CategoryLanding";
import { PerformerFAQ } from "./pages/PerformerFAQ";
import { SchoolFAQ } from "./pages/SchoolFAQ";
import { PublicCheckout } from "./pages/PublicCheckout";
import { CheckoutSuccess } from "./pages/CheckoutSuccess";
import { CheckoutCancelled } from "./pages/CheckoutCancelled";
import Sitemap from "./pages/Sitemap";
import Blog from "./pages/Blog";
import BlogDetail from "./pages/BlogDetail";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import DataSubjectRequest from "./pages/DataSubjectRequest";
import Contact from "./pages/Contact";
import CookieConsentBanner from "./components/CookieConsentBanner";
import CookiePreferencesModal from "./components/CookiePreferencesModal";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/search" component={Search} />
      <Route path="/shows/:slug" component={ShowDetail} />
      <Route path="/performer-dashboard" component={PerformerSignIn} />
      <Route path="/dashboard" component={PerformerDashboard} />
      <Route path="/admin-signin" component={AdminSignIn} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/performers/:id" component={PerformerProfile} />
      <Route path="/register" component={RegisterWithVerification} />
      <Route path="/recover" component={AccountRecovery} />
      <Route path="/categories/:slug" component={CategoryPage} />
      <Route path="/category/:slug" component={CategoryLanding} />
      <Route path="/faq/performers" component={PerformerFAQ} />
      <Route path="/faq/schools" component={SchoolFAQ} />
      <Route path="/checkout" component={PublicCheckout} />
      <Route path="/checkout-success" component={CheckoutSuccess} />
      <Route path="/checkout-cancelled" component={CheckoutCancelled} />
      <Route path="/sitemap" component={Sitemap} />
      <Route path="/blog" component={Blog} />
      <Route path="/blog/:slug" component={BlogDetail} />
      <Route path="/privacy" component={PrivacyPolicy} />
      <Route path="/terms" component={TermsOfService} />
      <Route path="/contact" component={Contact} />
      <Route path="/data-request" component={DataSubjectRequest} />
      <Route path="/verify-data-request" component={DataSubjectRequest} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
          <CookieConsentBanner />
          <CookiePreferencesModal />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
