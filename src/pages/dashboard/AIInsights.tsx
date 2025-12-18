import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import {
  Sparkles,
  Droplet,
  Footprints,
  Moon,
  Brain,
  TrendingUp,
  Target,
  FileText,
  Check,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type GoalMode = "productivity" | "sleep" | "stress" | "fitness";

const AIInsights = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [activeGoal, setActiveGoal] = useState<GoalMode>("productivity");
  const [reportDialogOpen, setReportDialogOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  // Load saved goal from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(`aiGoal_${user?.id}`);
    if (saved) {
      setActiveGoal(saved as GoalMode);
    }
  }, [user]);

  const handleGoalSelect = (goal: GoalMode) => {
    setActiveGoal(goal);
    localStorage.setItem(`aiGoal_${user?.id}`, goal);
    toast({ 
      title: `Goal set to ${goalModes.find(g => g.id === goal)?.name}!`,
      description: "Your recommendations will be tailored accordingly."
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const goalModes = [
    { id: "productivity" as GoalMode, name: "Productivity Boost", icon: Brain, description: "Focus on academic performance" },
    { id: "sleep" as GoalMode, name: "Better Sleep", icon: Moon, description: "Improve sleep quality" },
    { id: "stress" as GoalMode, name: "Stress Reduction", icon: Sparkles, description: "Manage stress levels" },
    { id: "fitness" as GoalMode, name: "Fitness Balance", icon: Footprints, description: "Physical wellness focus" },
  ];

  const getRecommendations = () => {
    switch (activeGoal) {
      case "productivity":
        return [
          { color: "blue", text: "💧 Drink 2 more glasses of water to maintain focus" },
          { color: "green", text: "📚 Your peak focus time is 9-11 AM - schedule hard tasks then" },
          { color: "purple", text: "⏱️ Take a 5-min break every 25 minutes for optimal retention" },
        ];
      case "sleep":
        return [
          { color: "purple", text: "😴 Start winding down 1 hour before your target bedtime" },
          { color: "blue", text: "☕ Avoid caffeine after 2 PM for better sleep quality" },
          { color: "yellow", text: "📱 Enable night mode on devices after 8 PM" },
        ];
      case "stress":
        return [
          { color: "green", text: "🧘 Try a 5-minute breathing exercise now" },
          { color: "purple", text: "🚶 A short walk can reduce stress by 40%" },
          { color: "blue", text: "📝 Write down 3 things you're grateful for today" },
        ];
      case "fitness":
        return [
          { color: "green", text: "🚶 Take a 10-minute walk between classes" },
          { color: "blue", text: "💪 Do 10 stretches during your study break" },
          { color: "yellow", text: "🏃 Aim for 30 minutes of activity today" },
        ];
    }
  };

  const getWeeklyInsights = () => {
    switch (activeGoal) {
      case "productivity":
        return [
          "✅ Your hydration has improved by 15% compared to last week",
          "📈 Productivity peaks between 9 AM - 12 PM",
          "💡 Consider adding more movement breaks during study sessions",
          "⚠️ Screen time increased - try the 20-20-20 rule",
        ];
      case "sleep":
        return [
          "😴 Average sleep time: 7.2 hours (goal: 8 hours)",
          "⚠️ Sleep quality dipped on days with late caffeine intake",
          "✅ Consistent wake-up time improved energy levels",
          "💡 Try dimming lights 1 hour before bed",
        ];
      case "stress":
        return [
          "📊 Stress levels moderate this week",
          "✅ 3 mood check-ins logged - keep it up!",
          "💡 Breathing exercises helped on high-stress days",
          "⚠️ Consider adding more social activities",
        ];
      case "fitness":
        return [
          "🚶 Average daily movement: 4,500 steps",
          "💡 Try to reach 7,000 steps daily",
          "✅ Good hydration supports activity recovery",
          "⚠️ Add stretching to your routine",
        ];
    }
  };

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
                  key={mode.id}
                  onClick={() => handleGoalSelect(mode.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all text-left ${
                    activeGoal === mode.id
                      ? "bg-primary/10 ring-2 ring-primary"
                      : "bg-muted/50 hover:bg-muted"
                  }`}
                >
                  <mode.icon className={`h-5 w-5 ${activeGoal === mode.id ? "text-primary" : "text-muted-foreground"}`} />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{mode.name}</p>
                    <p className="text-xs text-muted-foreground">{mode.description}</p>
                  </div>
                  {activeGoal === mode.id && (
                    <Check className="h-4 w-4 text-primary" />
                  )}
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
              <CardDescription>
                Insights tailored to your goal: {goalModes.find(g => g.id === activeGoal)?.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/30 space-y-3">
                <h4 className="font-medium">Key Insights:</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {getWeeklyInsights().map((insight, i) => (
                    <li key={i}>{insight}</li>
                  ))}
                </ul>
              </div>
              <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
                <Button variant="outline" className="w-full" onClick={() => setReportDialogOpen(true)}>
                  View Full Report
                </Button>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Full Weekly Wellness Report</DialogTitle>
                    <DialogDescription>
                      Comprehensive analysis based on your {goalModes.find(g => g.id === activeGoal)?.name} goal
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    <div className="p-4 rounded-lg bg-muted/30">
                      <h4 className="font-medium mb-2">Summary</h4>
                      <p className="text-sm text-muted-foreground">
                        This week you've made good progress towards your {goalModes.find(g => g.id === activeGoal)?.name.toLowerCase()} goals. 
                        Your overall wellness score is 78/100, which is a 5-point improvement from last week.
                      </p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/30">
                      <h4 className="font-medium mb-2">Detailed Insights</h4>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        {getWeeklyInsights().map((insight, i) => (
                          <li key={i}>{insight}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/30">
                      <h4 className="font-medium mb-2">Recommendations for Next Week</h4>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        {getRecommendations().map((rec, i) => (
                          <li key={i}>{rec.text}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>

          {/* Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-purple-500" />
                AI Recommendations
              </CardTitle>
              <CardDescription>
                Personalized for {goalModes.find(g => g.id === activeGoal)?.name.toLowerCase()}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {getRecommendations().map((rec, i) => (
                <div key={i} className={`p-3 rounded-lg bg-${rec.color}-500/10 border border-${rec.color}-500/20`}>
                  <p className="text-sm">{rec.text}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AIInsights;