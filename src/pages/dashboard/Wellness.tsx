import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Droplet, Coffee, Footprints, Eye, Activity, Plus, Minus, Utensils, Play, Pause, RotateCcw } from "lucide-react";
import { format, startOfDay, endOfDay } from "date-fns";

interface WaterLog {
  id: string;
  glasses: number;
  logged_at: string;
}

interface MealLog {
  id: string;
  meal_type: string;
  description: string | null;
  caffeine_mg: number;
  logged_at: string;
}

const Wellness = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [waterLogs, setWaterLogs] = useState<WaterLog[]>([]);
  const [mealLogs, setMealLogs] = useState<MealLog[]>([]);
  const [mealDialogOpen, setMealDialogOpen] = useState(false);
  const [mealForm, setMealForm] = useState({
    meal_type: "breakfast",
    description: "",
    caffeine_mg: "0",
  });

  // Eye break timer state
  const [eyeTimerSeconds, setEyeTimerSeconds] = useState(20 * 60); // 20 minutes
  const [eyeTimerRunning, setEyeTimerRunning] = useState(false);
  const [eyeBreakActive, setEyeBreakActive] = useState(false);
  const eyeIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const waterGoal = 8;
  const todayWater = waterLogs.reduce((acc, log) => acc + log.glasses, 0);
  const todayCaffeine = mealLogs.reduce((acc, log) => acc + (log.caffeine_mg || 0), 0);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchTodayData();
    }
  }, [user]);

  // Eye break timer effect
  useEffect(() => {
    if (eyeTimerRunning) {
      eyeIntervalRef.current = setInterval(() => {
        setEyeTimerSeconds((prev) => {
          if (prev <= 1) {
            if (!eyeBreakActive) {
              // Time for eye break
              setEyeBreakActive(true);
              toast({
                title: "Eye Break Time! 👀",
                description: "Look at something 20 feet away for 20 seconds.",
              });
              return 20; // 20 seconds for the break
            } else {
              // Break complete, restart timer
              setEyeBreakActive(false);
              toast({ title: "Great job! Timer restarted. 👁️" });
              return 20 * 60;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (eyeIntervalRef.current) {
        clearInterval(eyeIntervalRef.current);
      }
    }

    return () => {
      if (eyeIntervalRef.current) {
        clearInterval(eyeIntervalRef.current);
      }
    };
  }, [eyeTimerRunning, eyeBreakActive, toast]);

  const fetchTodayData = async () => {
    const today = new Date();
    const dayStart = startOfDay(today).toISOString();
    const dayEnd = endOfDay(today).toISOString();

    try {
      const [waterRes, mealRes] = await Promise.all([
        supabase
          .from("water_logs")
          .select("*")
          .eq("user_id", user?.id)
          .gte("logged_at", dayStart)
          .lte("logged_at", dayEnd),
        supabase
          .from("meal_logs")
          .select("*")
          .eq("user_id", user?.id)
          .gte("logged_at", dayStart)
          .lte("logged_at", dayEnd)
          .order("logged_at", { ascending: false }),
      ]);

      if (waterRes.data) setWaterLogs(waterRes.data);
      if (mealRes.data) setMealLogs(mealRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const addWater = async (glasses: number = 1) => {
    try {
      const { error } = await supabase.from("water_logs").insert({
        user_id: user?.id,
        glasses: glasses,
        logged_at: new Date().toISOString(),
      });

      if (error) throw error;
      toast({ title: "Great job staying hydrated! 💧" });
      fetchTodayData();
    } catch (error) {
      toast({ title: "Error logging water", variant: "destructive" });
    }
  };

  const removeWater = async () => {
    if (waterLogs.length === 0) return;
    
    try {
      const lastLog = waterLogs[waterLogs.length - 1];
      const { error } = await supabase
        .from("water_logs")
        .delete()
        .eq("id", lastLog.id);

      if (error) throw error;
      fetchTodayData();
    } catch (error) {
      toast({ title: "Error removing water log", variant: "destructive" });
    }
  };

  const addMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { error } = await supabase.from("meal_logs").insert({
        user_id: user?.id,
        meal_type: mealForm.meal_type,
        description: mealForm.description || null,
        caffeine_mg: parseInt(mealForm.caffeine_mg) || 0,
        logged_at: new Date().toISOString(),
      });

      if (error) throw error;
      toast({ title: "Meal logged! 🍽️" });
      setMealDialogOpen(false);
      setMealForm({ meal_type: "breakfast", description: "", caffeine_mg: "0" });
      fetchTodayData();
    } catch (error) {
      toast({ title: "Error logging meal", variant: "destructive" });
    }
  };

  const toggleEyeTimer = () => {
    setEyeTimerRunning(!eyeTimerRunning);
  };

  const resetEyeTimer = () => {
    setEyeTimerRunning(false);
    setEyeBreakActive(false);
    setEyeTimerSeconds(20 * 60);
  };

  const formatEyeTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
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
                  {todayWater}/{waterGoal}
                </div>
                <p className="text-sm text-muted-foreground mb-4">glasses today</p>
                <Progress value={(todayWater / waterGoal) * 100} className="mb-4" />
                <div className="flex justify-center gap-2">
                  <Button variant="outline" size="icon" onClick={removeWater} disabled={todayWater === 0}>
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Button onClick={() => addWater(1)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Glass
                  </Button>
                </div>
              </div>
              {todayWater >= waterGoal && (
                <p className="text-sm text-green-500 text-center">🎉 Daily goal reached!</p>
              )}
            </CardContent>
          </Card>

          {/* Meal & Caffeine Tracker */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Utensils className="h-5 w-5 text-orange-500" />
                Meals & Caffeine
              </CardTitle>
              <CardDescription>Track your food and caffeine intake</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <span className="text-sm flex items-center gap-2">
                    <Coffee className="h-4 w-4 text-amber-600" />
                    Today's caffeine
                  </span>
                  <span className="font-medium">{todayCaffeine}mg</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <span className="text-sm">Meals logged</span>
                  <span className="font-medium">{mealLogs.length}</span>
                </div>
              </div>

              <Dialog open={mealDialogOpen} onOpenChange={setMealDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Log Meal/Drink
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Log Meal or Drink</DialogTitle>
                    <DialogDescription>Track what you've consumed</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={addMeal} className="space-y-4">
                    <div className="space-y-2">
                      <Label>Type</Label>
                      <Select value={mealForm.meal_type} onValueChange={(v) => setMealForm({...mealForm, meal_type: v})}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="breakfast">Breakfast</SelectItem>
                          <SelectItem value="lunch">Lunch</SelectItem>
                          <SelectItem value="dinner">Dinner</SelectItem>
                          <SelectItem value="snack">Snack/Drink</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Input
                        id="description"
                        value={mealForm.description}
                        onChange={(e) => setMealForm({...mealForm, description: e.target.value})}
                        placeholder="e.g., Oatmeal with berries"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="caffeine">Caffeine (mg)</Label>
                      <Input
                        id="caffeine"
                        type="number"
                        value={mealForm.caffeine_mg}
                        onChange={(e) => setMealForm({...mealForm, caffeine_mg: e.target.value})}
                        placeholder="e.g., 95 for coffee"
                      />
                      <p className="text-xs text-muted-foreground">Coffee ~95mg, Tea ~47mg, Energy drink ~80mg</p>
                    </div>
                    <DialogFooter>
                      <Button type="submit">Log</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>

              {/* Recent meals */}
              {mealLogs.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-sm font-medium">Today's meals:</p>
                  {mealLogs.slice(0, 3).map((meal) => (
                    <div key={meal.id} className="text-sm text-muted-foreground flex justify-between">
                      <span className="capitalize">{meal.meal_type}</span>
                      <span>{format(new Date(meal.logged_at), "h:mm a")}</span>
                    </div>
                  ))}
                </div>
              )}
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
                <div className="p-4 rounded-lg bg-muted/30">
                  <p className="text-sm text-muted-foreground mb-2">
                    Connect a fitness device to track steps automatically
                  </p>
                  <Button variant="outline" size="sm" disabled>
                    Coming Soon
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Fitbit, Apple Watch, and WearOS support planned
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Eye Care - Now with working timer */}
          <Card className={eyeBreakActive ? "ring-2 ring-purple-500" : ""}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-purple-500" />
                Eye Care
              </CardTitle>
              <CardDescription>20-20-20 rule reminder</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center space-y-4">
                {eyeBreakActive ? (
                  <div className="p-4 rounded-lg bg-purple-500/20 animate-pulse">
                    <p className="text-lg font-bold text-purple-500 mb-2">👀 Look Away!</p>
                    <p className="text-sm text-muted-foreground">
                      Focus on something 20 feet away
                    </p>
                    <p className="text-3xl font-mono font-bold mt-2 text-purple-500">
                      {formatEyeTime(eyeTimerSeconds)}
                    </p>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-muted-foreground">
                      Every 20 minutes, look at something 20 feet away for 20 seconds.
                    </p>
                    <div className="text-3xl font-mono font-bold text-foreground">
                      {formatEyeTime(eyeTimerSeconds)}
                    </div>
                  </>
                )}
                <div className="flex justify-center gap-2">
                  <Button 
                    variant={eyeTimerRunning ? "secondary" : "default"} 
                    onClick={toggleEyeTimer}
                  >
                    {eyeTimerRunning ? (
                      <><Pause className="h-4 w-4 mr-2" />Pause</>
                    ) : (
                      <><Play className="h-4 w-4 mr-2" />Start</>
                    )}
                  </Button>
                  <Button variant="outline" onClick={resetEyeTimer}>
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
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
              <div className="text-center space-y-4">
                <div className="p-4 rounded-lg bg-muted/30">
                  <p className="text-sm text-muted-foreground mb-2">
                    Screen time tracking requires device integration
                  </p>
                  <Button variant="outline" size="sm" disabled>
                    Coming Soon
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Use your device's built-in screen time feature
                </p>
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