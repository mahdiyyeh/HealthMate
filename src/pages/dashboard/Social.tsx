import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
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
import { Users, Calendar, Trophy, BarChart3, Bell, Plus } from "lucide-react";

interface SocialEvent {
  id: string;
  name: string;
  type: string;
  date: string;
}

const Social = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [logDialogOpen, setLogDialogOpen] = useState(false);
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [socialEvents, setSocialEvents] = useState<SocialEvent[]>([]);
  const [eventForm, setEventForm] = useState({
    name: "",
    type: "social",
  });
  const [reminderSettings, setReminderSettings] = useState({
    weeklyReminder: true,
    eventSuggestions: true,
    reminderDays: "5",
  });

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(`socialEvents_${user?.id}`);
    if (saved) {
      setSocialEvents(JSON.parse(saved));
    }
    const savedSettings = localStorage.getItem(`socialReminders_${user?.id}`);
    if (savedSettings) {
      setReminderSettings(JSON.parse(savedSettings));
    }
  }, [user]);

  const logSocialEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventForm.name) {
      toast({ title: "Please enter event name", variant: "destructive" });
      return;
    }

    const newEvent: SocialEvent = {
      id: Date.now().toString(),
      name: eventForm.name,
      type: eventForm.type,
      date: new Date().toISOString(),
    };

    const updated = [newEvent, ...socialEvents];
    setSocialEvents(updated);
    localStorage.setItem(`socialEvents_${user?.id}`, JSON.stringify(updated));
    
    toast({ title: "Social event logged! 🎉" });
    setLogDialogOpen(false);
    setEventForm({ name: "", type: "social" });
  };

  const saveReminderSettings = () => {
    localStorage.setItem(`socialReminders_${user?.id}`, JSON.stringify(reminderSettings));
    toast({ title: "Reminder preferences saved!" });
    setSettingsDialogOpen(false);
  };

  // Get this week's events
  const thisWeekEvents = socialEvents.filter(event => {
    const eventDate = new Date(event.date);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return eventDate >= weekAgo;
  });

  // Calculate balance score based on social events
  const balanceScore = Math.min(100, 50 + thisWeekEvents.length * 15);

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
                <div className="text-5xl font-bold text-primary mb-2">{balanceScore}</div>
                <p className="text-sm text-muted-foreground mb-4">out of 100</p>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Academic Time</span>
                  <span>{100 - Math.min(50, thisWeekEvents.length * 10)}%</span>
                </div>
                <Progress value={100 - Math.min(50, thisWeekEvents.length * 10)} className="h-2" />
                <div className="flex justify-between text-sm">
                  <span>Social Time</span>
                  <span>{Math.min(50, thisWeekEvents.length * 10)}%</span>
                </div>
                <Progress value={Math.min(50, thisWeekEvents.length * 10)} className="h-2" />
              </div>
              <p className="text-sm text-muted-foreground">
                {thisWeekEvents.length === 0 
                  ? "Tip: Try to attend at least one social event this week!"
                  : thisWeekEvents.length < 3
                  ? "Good progress! Try to add one more social activity."
                  : "Great balance! Keep it up!"}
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
                <p className="text-2xl font-bold text-foreground">{thisWeekEvents.length}</p>
                <p className="text-sm text-muted-foreground">events this week</p>
              </div>

              <Dialog open={logDialogOpen} onOpenChange={setLogDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Log Social Event
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Log Social Event</DialogTitle>
                    <DialogDescription>Track a social activity you attended</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={logSocialEvent} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="eventName">Event Name</Label>
                      <Input
                        id="eventName"
                        value={eventForm.name}
                        onChange={(e) => setEventForm({...eventForm, name: e.target.value})}
                        placeholder="e.g., Dinner with friends"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Event Type</Label>
                      <Select value={eventForm.type} onValueChange={(v) => setEventForm({...eventForm, type: v})}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="social">Social</SelectItem>
                          <SelectItem value="academic">Academic</SelectItem>
                          <SelectItem value="sports">Sports</SelectItem>
                          <SelectItem value="club">Club/Organization</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <DialogFooter>
                      <Button type="submit">Log Event</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>

              {/* Recent logged events */}
              {socialEvents.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Recent events:</p>
                  {socialEvents.slice(0, 3).map((event) => (
                    <div key={event.id} className="text-sm flex justify-between p-2 rounded bg-muted/30">
                      <span>{event.name}</span>
                      <span className="text-muted-foreground text-xs capitalize">{event.type}</span>
                    </div>
                  ))}
                </div>
              )}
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
              {thisWeekEvents.length === 0 && (
                <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <p className="text-sm">
                    🎉 You haven't logged a social event this week. Consider joining a campus activity!
                  </p>
                </div>
              )}

              <Dialog open={settingsDialogOpen} onOpenChange={setSettingsDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full">
                    Set Reminder Preferences
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Reminder Preferences</DialogTitle>
                    <DialogDescription>Customize your social reminders</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Weekly Balance Reminder</Label>
                        <p className="text-xs text-muted-foreground">Get reminded to socialize</p>
                      </div>
                      <Switch
                        checked={reminderSettings.weeklyReminder}
                        onCheckedChange={(v) => setReminderSettings({...reminderSettings, weeklyReminder: v})}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Event Suggestions</Label>
                        <p className="text-xs text-muted-foreground">Show campus event suggestions</p>
                      </div>
                      <Switch
                        checked={reminderSettings.eventSuggestions}
                        onCheckedChange={(v) => setReminderSettings({...reminderSettings, eventSuggestions: v})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Remind after (days without social events)</Label>
                      <Select 
                        value={reminderSettings.reminderDays} 
                        onValueChange={(v) => setReminderSettings({...reminderSettings, reminderDays: v})}
                      >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="3">3 days</SelectItem>
                          <SelectItem value="5">5 days</SelectItem>
                          <SelectItem value="7">7 days</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={saveReminderSettings}>Save Preferences</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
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
                  { name: "🤝 First Event", unlocked: socialEvents.length >= 1 },
                  { name: "🎭 Social Butterfly", unlocked: socialEvents.length >= 5 },
                  { name: "⚖️ Balance Master", unlocked: balanceScore >= 80 },
                  { name: "🌟 Weekly Star", unlocked: thisWeekEvents.length >= 3 },
                ].map((achievement) => (
                  <div 
                    key={achievement.name} 
                    className={`text-center p-4 rounded-lg ${
                      achievement.unlocked 
                        ? "bg-yellow-500/10 border border-yellow-500/30" 
                        : "bg-muted/50 opacity-50"
                    }`}
                  >
                    <span className="text-sm">{achievement.name}</span>
                    {achievement.unlocked && (
                      <p className="text-xs text-yellow-500 mt-1">Unlocked!</p>
                    )}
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