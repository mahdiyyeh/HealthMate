import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Smile, Meh, Frown, Heart, MessageCircle, AlertTriangle, TrendingUp } from "lucide-react";
import { format, subDays, startOfDay, endOfDay } from "date-fns";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

interface MoodLog {
  id: string;
  mood_level: number;
  note: string | null;
  logged_at: string;
}

const MentalHealth = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [moodNote, setMoodNote] = useState("");
  const [moodLogs, setMoodLogs] = useState<MoodLog[]>([]);
  const [todayMood, setTodayMood] = useState<MoodLog | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchMoodLogs();
    }
  }, [user]);

  const fetchMoodLogs = async () => {
    try {
      // Get last 7 days of mood logs
      const weekAgo = subDays(new Date(), 7);
      
      const { data, error } = await supabase
        .from("mood_logs")
        .select("*")
        .eq("user_id", user?.id)
        .gte("logged_at", weekAgo.toISOString())
        .order("logged_at", { ascending: true });

      if (error) throw error;
      setMoodLogs(data || []);

      // Check if user already logged mood today
      const today = new Date();
      const todayLog = (data || []).find(log => {
        const logDate = new Date(log.logged_at);
        return logDate >= startOfDay(today) && logDate <= endOfDay(today);
      });
      setTodayMood(todayLog || null);
    } catch (error) {
      console.error("Error fetching mood logs:", error);
    }
  };

  const moods = [
    { value: 1, icon: Frown, label: "Struggling", color: "text-red-500", bgColor: "bg-red-500/10" },
    { value: 2, icon: Meh, label: "Low", color: "text-orange-500", bgColor: "bg-orange-500/10" },
    { value: 3, icon: Meh, label: "Okay", color: "text-yellow-500", bgColor: "bg-yellow-500/10" },
    { value: 4, icon: Smile, label: "Good", color: "text-green-500", bgColor: "bg-green-500/10" },
    { value: 5, icon: Smile, label: "Great", color: "text-primary", bgColor: "bg-primary/10" },
  ];

  const handleMoodSubmit = async () => {
    if (!selectedMood || !user) return;
    
    setSaving(true);
    try {
      const { error } = await supabase.from("mood_logs").insert({
        user_id: user.id,
        mood_level: selectedMood,
        note: moodNote || null,
        logged_at: new Date().toISOString(),
      });

      if (error) throw error;
      
      toast({ 
        title: "Mood logged! 💜", 
        description: "Keep taking care of yourself!" 
      });
      
      setSelectedMood(null);
      setMoodNote("");
      fetchMoodLogs();
    } catch (error) {
      toast({ title: "Error saving mood", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  // Prepare chart data
  const chartData = moodLogs.map(log => ({
    date: format(new Date(log.logged_at), "EEE"),
    mood: log.mood_level,
    fullDate: format(new Date(log.logged_at), "MMM d"),
  }));

  // Calculate average mood
  const avgMood = moodLogs.length > 0 
    ? (moodLogs.reduce((acc, log) => acc + log.mood_level, 0) / moodLogs.length).toFixed(1)
    : null;

  // Stress detection
  const recentStressful = moodLogs.filter(log => log.mood_level <= 2).length;
  const isHighStress = recentStressful >= 3;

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
          <h1 className="text-3xl font-bold text-foreground mb-2">Mental Health Support</h1>
          <p className="text-muted-foreground">
            Track your mood, get support, and maintain emotional wellbeing.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Daily Mood Check-in */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-red-500" />
                Daily Mood Check-in
              </CardTitle>
              <CardDescription>
                {todayMood 
                  ? `You logged your mood today as "${moods.find(m => m.value === todayMood.mood_level)?.label}"`
                  : "How are you feeling today?"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!todayMood ? (
                <>
                  <div className="flex justify-center gap-4 flex-wrap">
                    {moods.map((mood) => (
                      <button
                        key={mood.value}
                        onClick={() => setSelectedMood(mood.value)}
                        className={`flex flex-col items-center p-4 rounded-lg transition-all ${
                          selectedMood === mood.value
                            ? `${mood.bgColor} ring-2 ring-primary`
                            : "bg-muted/50 hover:bg-muted"
                        }`}
                      >
                        <mood.icon className={`h-8 w-8 ${mood.color}`} />
                        <span className="text-sm mt-2">{mood.label}</span>
                      </button>
                    ))}
                  </div>
                  <Textarea
                    placeholder="Add a note about how you're feeling (optional)..."
                    value={moodNote}
                    onChange={(e) => setMoodNote(e.target.value)}
                    rows={3}
                  />
                  <Button 
                    onClick={handleMoodSubmit} 
                    disabled={!selectedMood || saving} 
                    className="w-full"
                  >
                    {saving ? "Saving..." : "Log Mood"}
                  </Button>
                </>
              ) : (
                <div className="text-center py-4">
                  <div className={`inline-flex p-4 rounded-full ${moods.find(m => m.value === todayMood.mood_level)?.bgColor} mb-4`}>
                    {(() => {
                      const MoodIcon = moods.find(m => m.value === todayMood.mood_level)?.icon || Smile;
                      return <MoodIcon className={`h-12 w-12 ${moods.find(m => m.value === todayMood.mood_level)?.color}`} />;
                    })()}
                  </div>
                  {todayMood.note && (
                    <p className="text-muted-foreground italic">"{todayMood.note}"</p>
                  )}
                  <p className="text-sm text-muted-foreground mt-2">
                    Logged at {format(new Date(todayMood.logged_at), "h:mm a")}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Mood Trends */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Mood Trends
              </CardTitle>
              <CardDescription>Your emotional patterns this week</CardDescription>
            </CardHeader>
            <CardContent>
              {chartData.length >= 2 ? (
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip 
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            const moodLabel = moods.find(m => m.value === data.mood)?.label;
                            return (
                              <div className="bg-popover p-2 rounded shadow border">
                                <p className="text-sm font-medium">{data.fullDate}</p>
                                <p className="text-sm text-muted-foreground">{moodLabel}</p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="mood" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={2}
                        dot={{ fill: "hsl(var(--primary))" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-48 flex items-center justify-center bg-muted/30 rounded-lg">
                  <p className="text-muted-foreground text-sm">
                    Log moods for a few days to see trends
                  </p>
                </div>
              )}
              {avgMood && (
                <p className="text-sm text-center text-muted-foreground mt-4">
                  Weekly average: <span className="font-medium text-foreground">{avgMood}/5</span>
                </p>
              )}
            </CardContent>
          </Card>

          {/* WellMate Chat */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-purple-500" />
                WellMate Chat
              </CardTitle>
              <CardDescription>Your supportive companion</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm">
                    "Hi! I'm here to listen and support you. How can I help you today?"
                  </p>
                </div>
                <Button variant="outline" className="w-full">
                  Start Conversation
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Daily Affirmation */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Affirmation</CardTitle>
              <CardDescription>Positive thoughts for your day</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="p-4 rounded-lg bg-gradient-to-br from-primary/10 to-accent text-center">
                <p className="text-lg font-medium text-foreground italic">
                  "You are capable of amazing things. Take it one step at a time."
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Emergency Support */}
          <Card className={`border-destructive/50 ${isHighStress ? 'ring-2 ring-destructive/50' : ''}`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                {isHighStress ? "We're Here For You" : "Need Immediate Support?"}
              </CardTitle>
              <CardDescription>Help is available 24/7</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {isHighStress && (
                <p className="text-sm text-destructive font-medium mb-2">
                  We noticed you've been feeling low lately. Please reach out if you need support.
                </p>
              )}
              <p className="text-sm text-muted-foreground">
                If you're in crisis or need immediate support, please reach out:
              </p>
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  📞 Campus Counseling Services
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  📱 Crisis Text Line: Text HOME to 741741
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  🆘 National Suicide Prevention: 988
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default MentalHealth;
