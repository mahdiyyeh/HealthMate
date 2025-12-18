import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Droplet, Coffee, Footprints, Eye, Activity, Plus, Minus } from "lucide-react";

const Wellness = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [waterIntake, setWaterIntake] = useState(4);
  const waterGoal = 8;

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  const addWater = () => {
    if (waterIntake < waterGoal) {
      setWaterIntake(waterIntake + 1);
      toast({ title: "Great job staying hydrated!" });
    }
  };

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
          <h1 className="text-3xl font-bold text-foreground mb-2">Physical Wellness</h1>
          <p className="text-muted-foreground">
            Track your hydration, meals, and physical activity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Water Intake */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Droplet className="h-5 w-5 text-blue-500" />
                Water Intake
              </CardTitle>
              <CardDescription>Stay hydrated throughout the day</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-4xl font-bold text-foreground mb-2">
                  {waterIntake}/{waterGoal}
                </div>
                <p className="text-sm text-muted-foreground mb-4">glasses today</p>
                <Progress value={(waterIntake / waterGoal) * 100} className="mb-4" />
                <div className="flex justify-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setWaterIntake(Math.max(0, waterIntake - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Button onClick={addWater}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Glass
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Caffeine Tracker */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Coffee className="h-5 w-5 text-amber-600" />
                Caffeine Intake
              </CardTitle>
              <CardDescription>Monitor your coffee consumption</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <span className="text-sm">Today's caffeine</span>
                  <span className="font-medium">150mg</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <span className="text-sm">Recommended limit</span>
                  <span className="font-medium">400mg</span>
                </div>
                <Button variant="outline" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Log Drink
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Footprints className="h-5 w-5 text-green-500" />
                Activity
              </CardTitle>
              <CardDescription>Daily movement tracking</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center space-y-4">
                <div className="text-4xl font-bold text-foreground">5,234</div>
                <p className="text-sm text-muted-foreground">steps today</p>
                <Progress value={52} className="mb-2" />
                <p className="text-xs text-muted-foreground">52% of daily goal</p>
              </div>
            </CardContent>
          </Card>

          {/* Eye Care */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-purple-500" />
                Eye Care
              </CardTitle>
              <CardDescription>20-20-20 rule reminder</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center space-y-4">
                <p className="text-sm text-muted-foreground">
                  Every 20 minutes, look at something 20 feet away for 20 seconds.
                </p>
                <Button variant="outline" className="w-full">
                  Start Eye Break Timer
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Screen Time */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-red-500" />
                Screen Time
              </CardTitle>
              <CardDescription>Daily screen usage</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="text-center">
                  <div className="text-3xl font-bold text-foreground">4h 32m</div>
                  <p className="text-sm text-muted-foreground">today</p>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span>Study apps</span>
                  <span className="text-muted-foreground">2h 15m</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span>Social media</span>
                  <span className="text-muted-foreground">1h 30m</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Smartwatch Integration */}
          <Card>
            <CardHeader>
              <CardTitle>Smartwatch Integration</CardTitle>
              <CardDescription>Connect your fitness device</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center space-y-4">
                <div className="p-4 rounded-lg bg-muted/30">
                  <p className="text-sm text-muted-foreground mb-4">
                    Connect your Fitbit, Apple Watch, or WearOS device to sync health data automatically.
                  </p>
                  <Button variant="outline" disabled>
                    Coming Soon
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Wellness;
