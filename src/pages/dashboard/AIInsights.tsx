import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import {
  Sparkles,
  Droplet,
  Footprints,
  Moon,
  Brain,
  TrendingUp,
  Target,
  FileText,
} from "lucide-react";

const AIInsights = () => {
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

  const goalModes = [
    { name: "Productivity Boost", icon: Brain, description: "Focus on academic performance", active: true },
    { name: "Better Sleep", icon: Moon, description: "Improve sleep quality" },
    { name: "Stress Reduction", icon: Sparkles, description: "Manage stress levels" },
    { name: "Fitness Balance", icon: Footprints, description: "Physical wellness focus" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">AI Insights & Personalization</h1>
          <p className="text-muted-foreground">
            Personalized recommendations powered by AI analytics.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Wellness Dashboard */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Personalized Wellness Dashboard
              </CardTitle>
              <CardDescription>Your comprehensive wellness overview</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-4 rounded-lg bg-blue-500/10">
                  <Droplet className="h-6 w-6 text-blue-500 mx-auto mb-2" />
                  <p className="text-lg font-bold">75%</p>
                  <p className="text-xs text-muted-foreground">Hydration</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-green-500/10">
                  <Footprints className="h-6 w-6 text-green-500 mx-auto mb-2" />
                  <p className="text-lg font-bold">5,234</p>
                  <p className="text-xs text-muted-foreground">Steps</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-purple-500/10">
                  <Moon className="h-6 w-6 text-purple-500 mx-auto mb-2" />
                  <p className="text-lg font-bold">7.5h</p>
                  <p className="text-xs text-muted-foreground">Sleep</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-yellow-500/10">
                  <Brain className="h-6 w-6 text-yellow-500 mx-auto mb-2" />
                  <p className="text-lg font-bold">Good</p>
                  <p className="text-xs text-muted-foreground">Mood</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Overall Wellness Score</span>
                  <span className="font-medium text-primary">78/100</span>
                </div>
                <Progress value={78} className="h-3" />
              </div>
            </CardContent>
          </Card>

          {/* Goal Modes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-green-500" />
                Goal Modes
              </CardTitle>
              <CardDescription>Choose your focus area</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {goalModes.map((mode) => (
                <button
                  key={mode.name}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all text-left ${
                    mode.active
                      ? "bg-primary/10 ring-2 ring-primary"
                      : "bg-muted/50 hover:bg-muted"
                  }`}
                >
                  <mode.icon className={`h-5 w-5 ${mode.active ? "text-primary" : "text-muted-foreground"}`} />
                  <div>
                    <p className="font-medium text-sm">{mode.name}</p>
                    <p className="text-xs text-muted-foreground">{mode.description}</p>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Weekly Report */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Weekly AI Wellness Report
              </CardTitle>
              <CardDescription>Insights from your data this week</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/30 space-y-3">
                <h4 className="font-medium">Key Insights:</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>✅ Your hydration has improved by 15% compared to last week</li>
                  <li>⚠️ Sleep quality dipped on days with late study sessions</li>
                  <li>📈 Productivity peaks between 9 AM - 12 PM</li>
                  <li>💡 Consider adding more movement breaks during study sessions</li>
                </ul>
              </div>
              <Button variant="outline" className="w-full">
                View Full Report
              </Button>
            </CardContent>
          </Card>

          {/* Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-purple-500" />
                AI Recommendations
              </CardTitle>
              <CardDescription>Personalized suggestions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <p className="text-sm">💧 Drink 2 more glasses of water today</p>
              </div>
              <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                <p className="text-sm">🚶 Take a 10-minute walk before your next class</p>
              </div>
              <div className="p-3 rounded-lg bg-purple-500/10 border border-purple-500/20">
                <p className="text-sm">😴 Aim for 8 hours of sleep tonight</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AIInsights;
