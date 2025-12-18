import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Sparkles,
  Droplet,
  Clock,
  Moon,
  Brain,
  TrendingUp,
  Target,
  FileText,
  Check,
  Footprints,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type GoalMode = "productivity" | "sleep" | "stress" | "fitness";

interface WellnessData {
  hydrationPercent: number;
  waterGlasses: number;
  focusMinutes: number;
  moodLevel: number;
  moodLabel: string;
  deadlinesCompleted: number;
  totalDeadlines: number;
}

const AIInsights = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [activeGoal, setActiveGoal] = useState<GoalMode>("productivity");
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [wellnessData, setWellnessData] = useState<WellnessData>({
    hydrationPercent: 0,
    waterGlasses: 0,
    focusMinutes: 0,
    moodLevel: 0,
    moodLabel: "N/A",
    deadlinesCompleted: 0,
    totalDeadlines: 0,
  });
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  // Fetch wellness data from database
  useEffect(() => {
    if (user) {
      fetchWellnessData();
    }
  }, [user]);

  const fetchWellnessData = async () => {
    if (!user) return;
    setDataLoading(true);

    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999).toISOString();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

    try {
      // Fetch today's water logs
      const { data: waterLogs } = await supabase
        .from("water_logs")
        .select("glasses")
        .eq("user_id", user.id)
        .gte("logged_at", startOfDay)
        .lte("logged_at", endOfDay);

      const totalWater = waterLogs?.reduce((sum, log) => sum + log.glasses, 0) || 0;
      const hydrationGoal = 8; // 8 glasses per day
      const hydrationPercent = Math.min(Math.round((totalWater / hydrationGoal) * 100), 100);

      // Fetch today's mood logs
      const { data: moodLogs } = await supabase
        .from("mood_logs")
        .select("mood_level")
        .eq("user_id", user.id)
        .gte("logged_at", startOfDay)
        .lte("logged_at", endOfDay)
        .order("logged_at", { ascending: false })
        .limit(1);

      const latestMood = moodLogs?.[0]?.mood_level || 0;
      const moodLabels = ["N/A", "Low", "Fair", "Good", "Great", "Excellent"];
      const moodLabel = moodLabels[latestMood] || "N/A";

      // Fetch this week's focus sessions
      const { data: focusSessions } = await supabase
        .from("focus_sessions")
        .select("duration_minutes")
        .eq("user_id", user.id)
        .gte("started_at", weekAgo)
        .eq("completed", true);

      const totalFocusMinutes = focusSessions?.reduce((sum, session) => sum + session.duration_minutes, 0) || 0;

      // Fetch deadlines
      const { data: allDeadlines } = await supabase
        .from("deadlines")
        .select("completed")
        .eq("user_id", user.id);

      const completedDeadlines = allDeadlines?.filter(d => d.completed).length || 0;
      const totalDeadlines = allDeadlines?.length || 0;

      setWellnessData({
        hydrationPercent,
        waterGlasses: totalWater,
        focusMinutes: totalFocusMinutes,
        moodLevel: latestMood,
        moodLabel,
        deadlinesCompleted: completedDeadlines,
        totalDeadlines,
      });
    } catch (error) {
      console.error("Error fetching wellness data:", error);
    } finally {
      setDataLoading(false);
    }
  };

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

  // Calculate overall wellness score
  const calculateWellnessScore = () => {
    const hydrationScore = wellnessData.hydrationPercent * 0.3;
    const moodScore = (wellnessData.moodLevel / 5) * 100 * 0.3;
    const focusScore = Math.min((wellnessData.focusMinutes / 120) * 100, 100) * 0.2;
    const deadlineScore = wellnessData.totalDeadlines > 0 
      ? (wellnessData.deadlinesCompleted / wellnessData.totalDeadlines) * 100 * 0.2 
      : 50 * 0.2;
    return Math.round(hydrationScore + moodScore + focusScore + deadlineScore);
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
    const { hydrationPercent, waterGlasses, moodLevel, focusMinutes, deadlinesCompleted, totalDeadlines } = wellnessData;
    const waterNeeded = Math.max(0, 8 - waterGlasses);
    const recommendations: { color: string; text: string }[] = [];

    switch (activeGoal) {
      case "productivity":
        if (waterNeeded > 0) {
          recommendations.push({ color: "blue", text: `💧 Drink ${waterNeeded} more glass${waterNeeded > 1 ? 'es' : ''} of water to maintain focus` });
        } else {
          recommendations.push({ color: "green", text: "💧 Great hydration today! Keep it up for optimal focus" });
        }
        if (focusMinutes < 60) {
          recommendations.push({ color: "purple", text: "⏱️ Try a 25-minute focus session to boost productivity" });
        } else {
          recommendations.push({ color: "green", text: `📚 ${focusMinutes} minutes focused this week - excellent progress!` });
        }
        if (totalDeadlines > deadlinesCompleted) {
          recommendations.push({ color: "yellow", text: `📋 You have ${totalDeadlines - deadlinesCompleted} pending task${totalDeadlines - deadlinesCompleted > 1 ? 's' : ''} - tackle the easiest one first` });
        }
        break;
      case "sleep":
        recommendations.push({ color: "purple", text: "😴 Start winding down 1 hour before your target bedtime" });
        if (waterGlasses > 6) {
          recommendations.push({ color: "blue", text: "☕ Reduce fluids 2 hours before bed for better sleep" });
        } else {
          recommendations.push({ color: "blue", text: "☕ Avoid caffeine after 2 PM for better sleep quality" });
        }
        recommendations.push({ color: "yellow", text: "📱 Enable night mode on devices after 8 PM" });
        break;
      case "stress":
        if (moodLevel <= 2) {
          recommendations.push({ color: "green", text: "🧘 Your mood is low - try a 5-minute breathing exercise now" });
        } else {
          recommendations.push({ color: "green", text: "🧘 Maintain your mood with regular mindfulness breaks" });
        }
        recommendations.push({ color: "purple", text: "🚶 A short walk can reduce stress by 40%" });
        if (moodLevel <= 3) {
          recommendations.push({ color: "blue", text: "📝 Write down 3 things you're grateful for today" });
        }
        break;
      case "fitness":
        if (hydrationPercent < 50) {
          recommendations.push({ color: "blue", text: `💧 Hydrate! You're at ${hydrationPercent}% - drink water before exercising` });
        }
        recommendations.push({ color: "green", text: "🚶 Take a 10-minute walk between classes" });
        recommendations.push({ color: "yellow", text: "💪 Do 10 stretches during your study break" });
        break;
    }

    return recommendations.length > 0 ? recommendations : [{ color: "green", text: "✅ You're on track! Keep up the good work." }];
  };

  const getWeeklyInsights = () => {
    const { hydrationPercent, waterGlasses, moodLevel, moodLabel, focusMinutes, deadlinesCompleted, totalDeadlines } = wellnessData;
    const insights: string[] = [];

    // Hydration insights
    if (hydrationPercent >= 75) {
      insights.push(`✅ Excellent hydration at ${hydrationPercent}% - this supports focus and energy`);
    } else if (hydrationPercent >= 50) {
      insights.push(`📊 Hydration at ${hydrationPercent}% - try to reach 8 glasses daily`);
    } else {
      insights.push(`⚠️ Low hydration at ${hydrationPercent}% - this may affect energy levels`);
    }

    // Focus insights
    if (focusMinutes >= 120) {
      insights.push(`📈 Great focus time: ${focusMinutes} minutes this week`);
    } else if (focusMinutes > 0) {
      insights.push(`💡 ${focusMinutes} minutes focused this week - aim for 2+ hours`);
    } else {
      insights.push(`⏱️ No focus sessions logged - try the Pomodoro technique`);
    }

    // Mood insights
    if (moodLevel >= 4) {
      insights.push(`✅ Mood is ${moodLabel.toLowerCase()} - keep doing what works!`);
    } else if (moodLevel >= 2) {
      insights.push(`📊 Mood is ${moodLabel.toLowerCase()} - consider activities that boost your mood`);
    } else if (moodLevel > 0) {
      insights.push(`⚠️ Mood is ${moodLabel.toLowerCase()} - prioritize self-care today`);
    }

    // Deadline insights
    if (totalDeadlines > 0) {
      const completionRate = Math.round((deadlinesCompleted / totalDeadlines) * 100);
      if (completionRate >= 75) {
        insights.push(`✅ ${deadlinesCompleted}/${totalDeadlines} tasks completed (${completionRate}%)`);
      } else {
        insights.push(`📋 ${totalDeadlines - deadlinesCompleted} tasks remaining - break them into smaller steps`);
      }
    }

    return insights.length > 0 ? insights : ["📊 Start logging your activities to get personalized insights"];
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
              {dataLoading ? (
                <div className="flex items-center justify-center h-32">
                  <div className="animate-pulse text-muted-foreground">Loading wellness data...</div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="text-center p-4 rounded-lg bg-blue-500/10">
                      <Droplet className="h-6 w-6 text-blue-500 mx-auto mb-2" />
                      <p className="text-lg font-bold">{wellnessData.hydrationPercent}%</p>
                      <p className="text-xs text-muted-foreground">Hydration ({wellnessData.waterGlasses}/8)</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-green-500/10">
                      <Clock className="h-6 w-6 text-green-500 mx-auto mb-2" />
                      <p className="text-lg font-bold">{wellnessData.focusMinutes}m</p>
                      <p className="text-xs text-muted-foreground">Focus (week)</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-purple-500/10">
                      <Target className="h-6 w-6 text-purple-500 mx-auto mb-2" />
                      <p className="text-lg font-bold">{wellnessData.deadlinesCompleted}/{wellnessData.totalDeadlines}</p>
                      <p className="text-xs text-muted-foreground">Tasks Done</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-yellow-500/10">
                      <Brain className="h-6 w-6 text-yellow-500 mx-auto mb-2" />
                      <p className="text-lg font-bold">{wellnessData.moodLabel}</p>
                      <p className="text-xs text-muted-foreground">Mood</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Overall Wellness Score</span>
                      <span className="font-medium text-primary">{calculateWellnessScore()}/100</span>
                    </div>
                    <Progress value={calculateWellnessScore()} className="h-3" />
                  </div>
                </>
              )}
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
                        This week you've made progress towards your {goalModes.find(g => g.id === activeGoal)?.name.toLowerCase()} goals. 
                        Your overall wellness score is {calculateWellnessScore()}/100 based on your hydration, mood, focus time, and task completion.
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