import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Smile, Meh, Frown, Heart, MessageCircle, AlertTriangle, TrendingUp } from "lucide-react";

const MentalHealth = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [moodNote, setMoodNote] = useState("");

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  const moods = [
    { value: 1, icon: Frown, label: "Struggling", color: "text-red-500" },
    { value: 2, icon: Meh, label: "Low", color: "text-orange-500" },
    { value: 3, icon: Meh, label: "Okay", color: "text-yellow-500" },
    { value: 4, icon: Smile, label: "Good", color: "text-green-500" },
    { value: 5, icon: Smile, label: "Great", color: "text-primary" },
  ];

  const handleMoodSubmit = () => {
    if (selectedMood) {
      toast({ title: "Mood logged successfully", description: "Keep taking care of yourself!" });
      setSelectedMood(null);
      setMoodNote("");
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
              <CardDescription>How are you feeling today?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-center gap-4 flex-wrap">
                {moods.map((mood) => (
                  <button
                    key={mood.value}
                    onClick={() => setSelectedMood(mood.value)}
                    className={`flex flex-col items-center p-4 rounded-lg transition-all ${
                      selectedMood === mood.value
                        ? "bg-primary/10 ring-2 ring-primary"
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
              <Button onClick={handleMoodSubmit} disabled={!selectedMood} className="w-full">
                Log Mood
              </Button>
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
              <div className="h-48 flex items-center justify-center bg-muted/30 rounded-lg">
                <p className="text-muted-foreground text-sm">
                  Start logging moods to see trends
                </p>
              </div>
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
          <Card className="border-destructive/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                Need Immediate Support?
              </CardTitle>
              <CardDescription>Help is available 24/7</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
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
