import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FeatureCard from "@/components/FeatureCard";
import { useAuth } from "@/hooks/useAuth";
import {
  Calendar,
  Brain,
  Heart,
  Smile,
  Users,
  Sparkles,
  ArrowRight,
} from "lucide-react";

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const features = [
    {
      title: "Smart Scheduling",
      description: "Manage your university timetable, track deadlines, and get intelligent break suggestions.",
      icon: Calendar,
      path: "/dashboard/timetable",
    },
    {
      title: "Productivity Boost",
      description: "Personalized revision planning, focus challenges, and workload analysis to help you succeed.",
      icon: Brain,
      path: "/dashboard/productivity",
    },
    {
      title: "Physical Wellness",
      description: "Track hydration, meals, movement, and get reminders to maintain your physical health.",
      icon: Heart,
      path: "/dashboard/wellness",
    },
    {
      title: "Mental Health Support",
      description: "Daily mood check-ins, stress detection, and access to support resources when you need them.",
      icon: Smile,
      path: "/dashboard/mental-health",
    },
    {
      title: "Social Balance",
      description: "Track social activities, discover campus events, and maintain a healthy work-life balance.",
      icon: Users,
      path: "/dashboard/social",
    },
    {
      title: "AI Insights",
      description: "Personalized wellness recommendations and comprehensive health analytics powered by AI.",
      icon: Sparkles,
      path: "/dashboard/ai-insights",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-accent to-primary/10 py-20 lg:py-32">
          <div className="container">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
                Your Complete Student{" "}
                <span className="text-primary">Wellness Companion</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                HealthMate helps you manage your academic schedule, maintain physical wellness, 
                and support your mental health—all in one beautiful app designed for students.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  size="lg"
                  onClick={() => navigate(user ? "/dashboard" : "/auth?mode=signup")}
                  className="text-lg px-8"
                >
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                {!user && (
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => navigate("/auth")}
                    className="text-lg px-8"
                  >
                    Sign In
                  </Button>
                )}
              </div>
            </div>
          </div>
          
          {/* Decorative elements */}
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent-foreground/5 rounded-full blur-3xl" />
        </section>

        {/* Summary Section */}
        <section className="py-16 bg-card">
          <div className="container">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-4">
                Designed for Student Success
              </h2>
              <p className="text-muted-foreground">
                HealthMate understands the unique challenges students face. From managing 
                packed schedules to staying healthy during exam season, we've built features 
                that address every aspect of student life. Our smart tools help you study 
                smarter, not harder, while ensuring you never neglect your wellbeing.
              </p>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 lg:py-24">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Everything You Need to Thrive
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Comprehensive tools to support your academic journey and personal wellness.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature) => (
                <FeatureCard
                  key={feature.title}
                  title={feature.title}
                  description={feature.description}
                  icon={feature.icon}
                  path={feature.path}
                />
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-primary">
          <div className="container text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              Ready to Transform Your Student Life?
            </h2>
            <p className="text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
              Join thousands of students who are already using HealthMate to achieve 
              their academic goals while maintaining a healthy, balanced lifestyle.
            </p>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => navigate(user ? "/dashboard" : "/auth?mode=signup")}
              className="text-lg px-8"
            >
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
