import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Timetable from "./pages/dashboard/Timetable";
import Deadlines from "./pages/dashboard/Deadlines";
import Productivity from "./pages/dashboard/Productivity";
import Wellness from "./pages/dashboard/Wellness";
import MentalHealth from "./pages/dashboard/MentalHealth";
import Social from "./pages/dashboard/Social";
import AIInsights from "./pages/dashboard/AIInsights";
import Resources from "./pages/Resources";
import Help from "./pages/Help";
import { FAQ, Privacy, Terms, Contact } from "./pages/StaticPages";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/dashboard/timetable" element={<Timetable />} />
            <Route path="/dashboard/deadlines" element={<Deadlines />} />
            <Route path="/dashboard/productivity" element={<Productivity />} />
            <Route path="/dashboard/wellness" element={<Wellness />} />
            <Route path="/dashboard/mental-health" element={<MentalHealth />} />
            <Route path="/dashboard/social" element={<Social />} />
            <Route path="/dashboard/ai-insights" element={<AIInsights />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/help" element={<Help />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
