import { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Brain, Target, Clock, Trophy, Play, Pause, RotateCcw, BarChart3, Calendar } from "lucide-react";
import { format, startOfWeek, endOfWeek, startOfDay } from "date-fns";

interface FocusSession {
  id: string;
  duration_minutes: number;
  session_type: string;
  completed: boolean;
  started_at: string;
  ended_at: string;
}

const Productivity = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Focus Timer State
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionType, setSessionType] = useState<"focus" | "break">("focus");
  const [sessionStart, setSessionStart] = useState<Date | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Analytics State
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [weeklyStats, setWeeklyStats] = useState({ totalMinutes: 0, sessionCount: 0 });

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchSessions();
    }
  }, [user]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev === 0) {
            if (timerMinutes === 0) {
              // Timer complete
              handleTimerComplete();
              return 0;
            }
            setTimerMinutes((m) => m - 1);
            return 59;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timerMinutes]);

  const fetchSessions = async () => {
    try {
      const weekStart = startOfWeek(new Date());
      const weekEnd = endOfWeek(new Date());

      const { data, error } = await supabase
        .from("focus_sessions")
        .select("*")
        .eq("user_id", user?.id)
        .gte("started_at", weekStart.toISOString())
        .lte("started_at", weekEnd.toISOString())
        .order("started_at", { ascending: false });

      if (error) throw error;
      
      setSessions(data || []);
      
      const focusSessions = (data || []).filter(s => s.session_type === "focus" && s.completed);
      const totalMinutes = focusSessions.reduce((acc, s) => acc + s.duration_minutes, 0);
      setWeeklyStats({
        totalMinutes,
        sessionCount: focusSessions.length,
      });
    } catch (error) {
      console.error("Error fetching sessions:", error);
    }
  };

  const handleTimerComplete = async () => {
    setIsRunning(false);
    
    if (sessionStart && user) {
      const duration = sessionType === "focus" ? 25 : 5;
      
      try {
        await supabase.from("focus_sessions").insert({
          user_id: user.id,
          duration_minutes: duration,
          session_type: sessionType,
          completed: true,
          started_at: sessionStart.toISOString(),
          ended_at: new Date().toISOString(),
        });
        
        toast({ 
          title: sessionType === "focus" ? "Focus session complete! 🎉" : "Break over!",
          description: sessionType === "focus" ? "Great work! Take a break." : "Ready to focus again?"
        });
        
        fetchSessions();
      } catch (error) {
        console.error("Error saving session:", error);
      }
    }

    // Switch session type
    if (sessionType === "focus") {
      setSessionType("break");
      setTimerMinutes(5);
    } else {
      setSessionType("focus");
      setTimerMinutes(25);
    }
    setTimerSeconds(0);
    setSessionStart(null);
  };

  const startTimer = () => {
    setIsRunning(true);
    setSessionStart(new Date());
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimerMinutes(sessionType === "focus" ? 25 : 5);
    setTimerSeconds(0);
    setSessionStart(null);
  };

  const switchMode = (mode: "focus" | "break") => {
    setSessionType(mode);
    setTimerMinutes(mode === "focus" ? 25 : 5);
    setTimerSeconds(0);
    setIsRunning(false);
    setSessionStart(null);
  };

  const totalProgress = sessionType === "focus" 
    ? ((25 * 60 - (timerMinutes * 60 + timerSeconds)) / (25 * 60)) * 100
    : ((5 * 60 - (timerMinutes * 60 + timerSeconds)) / (5 * 60)) * 100;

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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Academic & Productivity</h1>
            <p className="text-muted-foreground">
              Track your study sessions, manage workload, and boost your focus.
            </p>
          </div>
          <Link to="/dashboard/deadlines">
            <Button variant="outline">
              <Calendar className="h-4 w-4 mr-2" />
              Deadline Tracker
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Focus Timer */}
          <Card className="lg:row-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className={`h-5 w-5 ${sessionType === "focus" ? "text-primary" : "text-green-500"}`} />
                {sessionType === "focus" ? "Focus Timer" : "Break Time"}
              </CardTitle>
              <CardDescription>Pomodoro-style study session</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex gap-2 justify-center">
                <Button 
                  variant={sessionType === "focus" ? "default" : "outline"} 
                  size="sm"
                  onClick={() => switchMode("focus")}
                  disabled={isRunning}
                >
                  Focus (25m)
                </Button>
                <Button 
                  variant={sessionType === "break" ? "default" : "outline"} 
                  size="sm"
                  onClick={() => switchMode("break")}
                  disabled={isRunning}
                >
                  Break (5m)
                </Button>
              </div>
              
              <div className="text-center">
                <div className="text-6xl font-bold text-foreground mb-4 font-mono">
                  {String(timerMinutes).padStart(2, '0')}:{String(timerSeconds).padStart(2, '0')}
                </div>
                <Progress value={totalProgress} className="mb-6 h-2" />
                <div className="flex justify-center gap-2">
                  {!isRunning ? (
                    <Button onClick={startTimer} size="lg">
                      <Play className="h-5 w-5 mr-2" />
                      Start
                    </Button>
                  ) : (
                    <Button onClick={pauseTimer} variant="secondary" size="lg">
                      <Pause className="h-5 w-5 mr-2" />
                      Pause
                    </Button>
                  )}
                  <Button variant="outline" size="lg" onClick={resetTimer}>
                    <RotateCcw className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              {sessionType === "focus" && (
                <p className="text-sm text-muted-foreground text-center">
                  💡 Tip: Stay focused and avoid distractions for better results!
                </p>
              )}
            </CardContent>
          </Card>

          {/* Weekly Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                This Week
              </CardTitle>
              <CardDescription>Your productivity overview</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 rounded-lg bg-primary/10">
                  <p className="text-3xl font-bold text-primary">
                    {Math.floor(weeklyStats.totalMinutes / 60)}h {weeklyStats.totalMinutes % 60}m
                  </p>
                  <p className="text-sm text-muted-foreground">Total Focus Time</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-green-500/10">
                  <p className="text-3xl font-bold text-green-500">{weeklyStats.sessionCount}</p>
                  <p className="text-sm text-muted-foreground">Sessions Completed</p>
                </div>
              </div>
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
                  <span className="text-sm font-medium text-primary">
                    {Math.floor(weeklyStats.totalMinutes / 60)}/20 hrs
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <span className="text-sm">Complete 20 focus sessions</span>
                  <span className="text-sm font-medium text-primary">
                    {weeklyStats.sessionCount}/20
                  </span>
                </div>
                <Progress 
                  value={(weeklyStats.sessionCount / 20) * 100} 
                  className="h-2"
                />
              </div>
            </CardContent>
          </Card>

          {/* Recent Sessions */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                Recent Sessions
              </CardTitle>
              <CardDescription>Your latest study sessions</CardDescription>
            </CardHeader>
            <CardContent>
              {sessions.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">
                  No sessions this week. Start a focus timer to begin tracking!
                </p>
              ) : (
                <div className="space-y-2">
                  {sessions.slice(0, 5).map((session) => (
                    <div key={session.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${session.session_type === 'focus' ? 'bg-primary' : 'bg-green-500'}`} />
                        <span className="text-sm font-medium capitalize">{session.session_type}</span>
                        <span className="text-sm text-muted-foreground">{session.duration_minutes} min</span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(session.started_at), "MMM d, h:mm a")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Productivity;
