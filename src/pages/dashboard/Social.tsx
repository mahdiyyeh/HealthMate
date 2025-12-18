import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { Users, Calendar, Trophy, BarChart3, Bell } from "lucide-react";

const Social = () => {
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

  const campusEvents = [
    { name: "Study Group - Calculus", time: "Today, 3:00 PM", type: "Academic" },
    { name: "Movie Night", time: "Friday, 7:00 PM", type: "Social" },
    { name: "Intramural Basketball", time: "Saturday, 2:00 PM", type: "Sports" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Social Life & Balance</h1>
          <p className="text-muted-foreground">
            Maintain a healthy work-life balance through social engagement.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Social Balance Score */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Social Balance Score
              </CardTitle>
              <CardDescription>Your work-life balance this week</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-5xl font-bold text-primary mb-2">72</div>
                <p className="text-sm text-muted-foreground mb-4">out of 100</p>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Academic Time</span>
                  <span>65%</span>
                </div>
                <Progress value={65} className="h-2" />
                <div className="flex justify-between text-sm">
                  <span>Social Time</span>
                  <span>35%</span>
                </div>
                <Progress value={35} className="h-2" />
              </div>
              <p className="text-sm text-muted-foreground">
                Tip: Try to attend at least one social event this week!
              </p>
            </CardContent>
          </Card>

          {/* Campus Events */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-green-500" />
                Campus Activities
              </CardTitle>
              <CardDescription>Suggested events for you</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {campusEvents.map((event, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div>
                      <p className="font-medium text-sm">{event.name}</p>
                      <p className="text-xs text-muted-foreground">{event.time}</p>
                    </div>
                    <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">
                      {event.type}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Social Events Log */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-purple-500" />
                Social Events Log
              </CardTitle>
              <CardDescription>Track your social activities</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center p-4 rounded-lg bg-muted/30">
                <p className="text-2xl font-bold text-foreground">2</p>
                <p className="text-sm text-muted-foreground">events this week</p>
              </div>
              <Button variant="outline" className="w-full">
                Log Social Event
              </Button>
            </CardContent>
          </Card>

          {/* Weekly Reminder */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-yellow-500" />
                Social Reminders
              </CardTitle>
              <CardDescription>Stay connected</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                <p className="text-sm">
                  🎉 You haven't attended a social event in 5 days. Consider joining a campus activity this weekend!
                </p>
              </div>
              <Button variant="outline" className="w-full">
                Set Reminder Preferences
              </Button>
            </CardContent>
          </Card>

          {/* Achievements */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                Social Achievements
              </CardTitle>
              <CardDescription>Your social milestones</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  "🤝 First Event",
                  "🎭 Social Butterfly",
                  "⚖️ Balance Master",
                  "🌟 Weekly Star",
                ].map((achievement) => (
                  <div key={achievement} className="text-center p-4 rounded-lg bg-muted/50">
                    <span className="text-sm">{achievement}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Social;
