import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { Brain, Target, Clock, Trophy, Play, BarChart3 } from "lucide-react";

const Productivity = () => {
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

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Academic & Productivity</h1>
          <p className="text-muted-foreground">
            Track your study sessions, manage workload, and boost your focus.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Focus Timer */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Focus Timer
              </CardTitle>
              <CardDescription>Start a Pomodoro-style study session</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-5xl font-bold text-foreground mb-4">25:00</div>
                <Progress value={100} className="mb-4" />
                <div className="flex justify-center gap-2">
                  <Button>
                    <Play className="h-4 w-4 mr-2" />
                    Start Focus
                  </Button>
                  <Button variant="outline">Break</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Workload Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-purple-500" />
                Workload Analysis
              </CardTitle>
              <CardDescription>Your current academic load</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>This Week</span>
                    <span className="text-muted-foreground">Moderate</span>
                  </div>
                  <Progress value={60} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Next Week</span>
                    <span className="text-muted-foreground">Heavy</span>
                  </div>
                  <Progress value={85} className="h-2" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Consider spreading out your study sessions to avoid burnout.
              </p>
            </CardContent>
          </Card>

          {/* Goals */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-green-500" />
                Weekly Goals
              </CardTitle>
              <CardDescription>Track your study goals</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <span className="text-sm">Study 20 hours</span>
                  <span className="text-sm font-medium text-primary">12/20 hrs</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <span className="text-sm">Complete 5 assignments</span>
                  <span className="text-sm font-medium text-primary">3/5</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <span className="text-sm">10 focus sessions</span>
                  <span className="text-sm font-medium text-primary">7/10</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Achievements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                Achievements
              </CardTitle>
              <CardDescription>Your productivity milestones</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                {["🔥 5 Day Streak", "📚 100 Hours", "🎯 Goal Crusher"].map((achievement) => (
                  <div key={achievement} className="text-center p-3 rounded-lg bg-muted/50">
                    <span className="text-sm">{achievement}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Analytics Preview */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Productivity Analytics
              </CardTitle>
              <CardDescription>Your study patterns over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-48 flex items-center justify-center bg-muted/30 rounded-lg">
                <p className="text-muted-foreground">
                  Start tracking your study sessions to see analytics
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Productivity;
