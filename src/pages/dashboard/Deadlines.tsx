import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Plus, Trash2, AlertTriangle, Calendar, Clock, Target } from "lucide-react";
import { format, parseISO, differenceInDays, startOfDay, addDays } from "date-fns";

interface Deadline {
  id: string;
  title: string;
  subject: string | null;
  due_date: string;
  difficulty_level: string | null;
  estimated_hours: number | null;
  completed: boolean;
}

const Deadlines = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    subject: "",
    due_date: "",
    difficulty_level: "medium",
    estimated_hours: "",
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchDeadlines();
    }
  }, [user]);

  const fetchDeadlines = async () => {
    try {
      const { data, error } = await supabase
        .from("deadlines")
        .select("*")
        .eq("user_id", user?.id)
        .order("due_date", { ascending: true });

      if (error) throw error;
      setDeadlines(data || []);
    } catch (error) {
      toast({ title: "Error loading deadlines", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.due_date) {
      toast({ title: "Please fill required fields", variant: "destructive" });
      return;
    }

    try {
      const { error } = await supabase.from("deadlines").insert({
        user_id: user?.id,
        title: formData.title,
        subject: formData.subject || null,
        due_date: formData.due_date,
        difficulty_level: formData.difficulty_level,
        estimated_hours: formData.estimated_hours ? parseFloat(formData.estimated_hours) : null,
      });

      if (error) throw error;
      toast({ title: "Deadline added!" });
      setDialogOpen(false);
      setFormData({ title: "", subject: "", due_date: "", difficulty_level: "medium", estimated_hours: "" });
      fetchDeadlines();
    } catch (error) {
      toast({ title: "Error saving deadline", variant: "destructive" });
    }
  };

  const toggleComplete = async (id: string, completed: boolean) => {
    try {
      const { error } = await supabase
        .from("deadlines")
        .update({ completed: !completed })
        .eq("id", id);

      if (error) throw error;
      fetchDeadlines();
    } catch (error) {
      toast({ title: "Error updating deadline", variant: "destructive" });
    }
  };

  const deleteDeadline = async (id: string) => {
    try {
      const { error } = await supabase.from("deadlines").delete().eq("id", id);
      if (error) throw error;
      toast({ title: "Deadline deleted" });
      fetchDeadlines();
    } catch (error) {
      toast({ title: "Error deleting deadline", variant: "destructive" });
    }
  };

  // Stress prediction based on deadline clustering
  const calculateStressLevel = () => {
    const upcoming = deadlines.filter(d => !d.completed);
    const next7Days = upcoming.filter(d => {
      const days = differenceInDays(parseISO(d.due_date), new Date());
      return days >= 0 && days <= 7;
    });
    
    if (next7Days.length >= 5) return { level: "high", score: 90, color: "text-red-500" };
    if (next7Days.length >= 3) return { level: "medium", score: 60, color: "text-yellow-500" };
    return { level: "low", score: 30, color: "text-green-500" };
  };

  const stress = calculateStressLevel();
  const upcomingDeadlines = deadlines.filter(d => !d.completed);
  const completedDeadlines = deadlines.filter(d => d.completed);

  if (authLoading || loading) {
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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Deadline Tracker</h1>
            <p className="text-muted-foreground">Manage assignments and exams</p>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" />Add Deadline</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Deadline</DialogTitle>
                <DialogDescription>Track an assignment or exam deadline</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Math Assignment 3"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="e.g., Mathematics"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="due_date">Due Date *</Label>
                    <Input
                      id="due_date"
                      type="datetime-local"
                      value={formData.due_date}
                      onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Difficulty</Label>
                    <Select value={formData.difficulty_level} onValueChange={(v) => setFormData({ ...formData, difficulty_level: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hours">Estimated Hours</Label>
                  <Input
                    id="hours"
                    type="number"
                    step="0.5"
                    value={formData.estimated_hours}
                    onChange={(e) => setFormData({ ...formData, estimated_hours: e.target.value })}
                    placeholder="e.g., 5"
                  />
                </div>
                <DialogFooter>
                  <Button type="submit">Add Deadline</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stress Prediction Card */}
        <Card className={`mb-6 border-l-4 ${stress.level === 'high' ? 'border-l-red-500' : stress.level === 'medium' ? 'border-l-yellow-500' : 'border-l-green-500'}`}>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className={`h-5 w-5 ${stress.color}`} />
              Stress Prediction
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <Progress value={stress.score} className="h-3" />
              </div>
              <span className={`font-medium ${stress.color}`}>{stress.level.toUpperCase()}</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {stress.level === 'high' 
                ? "⚠️ Multiple deadlines clustering! Consider rescheduling some tasks."
                : stress.level === 'medium'
                ? "📋 Moderate workload ahead. Stay organized!"
                : "✅ Your workload looks manageable."}
            </p>
          </CardContent>
        </Card>

        {/* Upcoming Deadlines */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            Upcoming ({upcomingDeadlines.length})
          </h2>
          {upcomingDeadlines.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No upcoming deadlines. Add one to get started!
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3">
              {upcomingDeadlines.map((deadline) => {
                const daysLeft = differenceInDays(parseISO(deadline.due_date), startOfDay(new Date()));
                const isUrgent = daysLeft <= 2;
                
                return (
                  <Card key={deadline.id} className={`hover:border-primary/50 transition-colors ${isUrgent ? 'border-red-500/50' : ''}`}>
                    <CardContent className="flex items-center gap-4 py-4">
                      <Checkbox
                        checked={deadline.completed}
                        onCheckedChange={() => toggleComplete(deadline.id, deadline.completed)}
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-foreground truncate">{deadline.title}</h3>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {format(parseISO(deadline.due_date), "MMM d, h:mm a")}
                          </span>
                          {deadline.subject && <span>{deadline.subject}</span>}
                          {deadline.difficulty_level && (
                            <span className={`px-2 py-0.5 rounded text-xs ${
                              deadline.difficulty_level === 'hard' ? 'bg-red-500/10 text-red-500' :
                              deadline.difficulty_level === 'medium' ? 'bg-yellow-500/10 text-yellow-500' :
                              'bg-green-500/10 text-green-500'
                            }`}>
                              {deadline.difficulty_level}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`text-sm font-medium ${isUrgent ? 'text-red-500' : 'text-muted-foreground'}`}>
                          {daysLeft === 0 ? 'Today!' : daysLeft === 1 ? 'Tomorrow' : `${daysLeft} days`}
                        </span>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => deleteDeadline(deadline.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        {/* Completed Deadlines */}
        {completedDeadlines.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold text-muted-foreground mb-4">
              Completed ({completedDeadlines.length})
            </h2>
            <div className="grid gap-3 opacity-60">
              {completedDeadlines.map((deadline) => (
                <Card key={deadline.id}>
                  <CardContent className="flex items-center gap-4 py-4">
                    <Checkbox
                      checked={deadline.completed}
                      onCheckedChange={() => toggleComplete(deadline.id, deadline.completed)}
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground truncate line-through">{deadline.title}</h3>
                      <div className="text-sm text-muted-foreground mt-1">
                        {format(parseISO(deadline.due_date), "MMM d")}
                        {deadline.subject && ` • ${deadline.subject}`}
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => deleteDeadline(deadline.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Deadlines;
