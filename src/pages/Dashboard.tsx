import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import {
  Calendar,
  Brain,
  Heart,
  Smile,
  Users,
  Sparkles,
  Clock,
  Target,
  TrendingUp,
  AlertCircle,
} from "lucide-react";

const Dashboard = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const quickActions = [
    {
      title: "Timetable",
      description: "View and manage your schedule",
      icon: Calendar,
      path: "/dashboard/timetable",
      color: "text-blue-500",
    },
    {
      title: "Deadlines",
      description: "Track assignments and exams",
      icon: AlertCircle,
      path: "/dashboard/deadlines",
      color: "text-orange-500",
    },
    {
      title: "Productivity",
      description: "Focus timer and tracking",
      icon: Brain,
      path: "/dashboard/productivity",
      color: "text-purple-500",
    },
    {
      title: "Wellness",
      description: "Log health metrics",
      icon: Heart,
      path: "/dashboard/wellness",
      color: "text-red-500",
    },
    {
      title: "Mental Health",
      description: "Check in on your mood",
      icon: Smile,
      path: "/dashboard/mental-health",
      color: "text-yellow-500",
    },
    {
      title: "Social",
      description: "Balance your social life",
      icon: Users,
      path: "/dashboard/social",
      color: "text-green-500",
    },
    {
      title: "AI Insights",
      description: "Personalized recommendations",
      icon: Sparkles,
      path: "/dashboard/ai-insights",
      color: "text-primary",
    },
  ];

  const stats = [
    { label: "Classes Today", value: "3", icon: Clock },
    { label: "Upcoming Deadlines", value: "5", icon: Target },
    { label: "Wellness Score", value: "78%", icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Welcome back{user?.user_metadata?.full_name ? `, ${user.user_metadata.full_name}` : ""}!
          </h1>
          <p className="text-muted-foreground">
            Here's an overview of your wellness and academic progress.
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="flex items-center gap-4 pt-6">
                <div className="p-3 rounded-full bg-primary/10">
                  <stat.icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <h2 className="text-xl font-semibold text-foreground mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link key={action.title} to={action.path}>
              <Card className="h-full transition-all duration-200 hover:shadow-md hover:border-primary/50 cursor-pointer">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <action.icon className={`h-5 w-5 ${action.color}`} />
                    <CardTitle className="text-base">{action.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription>{action.description}</CardDescription>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Dashboard;
