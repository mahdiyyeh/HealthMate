import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2, Edit2, Calendar, Clock, MapPin, ArrowUpDown } from "lucide-react";
import { format, isBefore, parseISO } from "date-fns";

interface TimetableEntry {
  id: string;
  class_name: string;
  location: string | null;
  start_time: string;
  end_time: string;
  is_recurring: boolean;
}

const Timetable = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [entries, setEntries] = useState<TimetableEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TimetableEntry | null>(null);
  const [selectedEntries, setSelectedEntries] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<"chronological" | "alphabetical">("chronological");
  const [viewMode, setViewMode] = useState<"day" | "week" | "month">("week");

  const [formData, setFormData] = useState({
    class_name: "",
    location: "",
    start_time: "",
    end_time: "",
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchEntries();
    }
  }, [user]);

  const fetchEntries = async () => {
    try {
      const { data, error } = await supabase
        .from("timetable_entries")
        .select("*")
        .eq("user_id", user?.id)
        .order("start_time", { ascending: true });

      if (error) throw error;
      setEntries(data || []);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load timetable entries.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.class_name || !formData.start_time || !formData.end_time) {
      toast({
        title: "Missing fields",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    try {
      if (editingEntry) {
        const { error } = await supabase
          .from("timetable_entries")
          .update({
            class_name: formData.class_name,
            location: formData.location || null,
            start_time: formData.start_time,
            end_time: formData.end_time,
          })
          .eq("id", editingEntry.id);

        if (error) throw error;
        toast({ title: "Entry updated successfully" });
      } else {
        const { error } = await supabase.from("timetable_entries").insert({
          user_id: user?.id,
          class_name: formData.class_name,
          location: formData.location || null,
          start_time: formData.start_time,
          end_time: formData.end_time,
        });

        if (error) throw error;
        toast({ title: "Entry added successfully" });
      }

      setDialogOpen(false);
      resetForm();
      fetchEntries();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save entry.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from("timetable_entries")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast({ title: "Entry deleted" });
      fetchEntries();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete entry.",
        variant: "destructive",
      });
    }
  };

  const handleBulkDelete = async () => {
    if (selectedEntries.length === 0) return;

    try {
      const { error } = await supabase
        .from("timetable_entries")
        .delete()
        .in("id", selectedEntries);

      if (error) throw error;
      toast({ title: `${selectedEntries.length} entries deleted` });
      setSelectedEntries([]);
      setDeleteDialogOpen(false);
      fetchEntries();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete entries.",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      class_name: "",
      location: "",
      start_time: "",
      end_time: "",
    });
    setEditingEntry(null);
  };

  const openEditDialog = (entry: TimetableEntry) => {
    setEditingEntry(entry);
    setFormData({
      class_name: entry.class_name,
      location: entry.location || "",
      start_time: entry.start_time.slice(0, 16),
      end_time: entry.end_time.slice(0, 16),
    });
    setDialogOpen(true);
  };

  const toggleSelectEntry = (id: string) => {
    setSelectedEntries((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  const now = new Date();
  const pastEntries = entries.filter((e) => isBefore(parseISO(e.end_time), now));
  const upcomingEntries = entries.filter((e) => !isBefore(parseISO(e.end_time), now));

  const sortEntries = (items: TimetableEntry[]) => {
    if (sortBy === "alphabetical") {
      return [...items].sort((a, b) => a.class_name.localeCompare(b.class_name));
    }
    return items;
  };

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
            <h1 className="text-3xl font-bold text-foreground">Timetable</h1>
            <p className="text-muted-foreground">Manage your class schedule</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Select value={viewMode} onValueChange={(v: "day" | "week" | "month") => setViewMode(v)}>
              <SelectTrigger className="w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Day</SelectItem>
                <SelectItem value="week">Week</SelectItem>
                <SelectItem value="month">Month</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortBy(sortBy === "chronological" ? "alphabetical" : "chronological")}
            >
              <ArrowUpDown className="h-4 w-4 mr-2" />
              {sortBy === "chronological" ? "A-Z" : "Time"}
            </Button>

            {selectedEntries.length > 0 && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete ({selectedEntries.length})
              </Button>
            )}

            <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Class
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingEntry ? "Edit Entry" : "Add New Entry"}</DialogTitle>
                  <DialogDescription>
                    {editingEntry ? "Update your class details" : "Add a new class to your timetable"}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="class_name">Class Name *</Label>
                    <Input
                      id="class_name"
                      value={formData.class_name}
                      onChange={(e) => setFormData({ ...formData, class_name: e.target.value })}
                      placeholder="e.g., Mathematics 101"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="e.g., Room 302"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="start_time">Start Time *</Label>
                      <Input
                        id="start_time"
                        type="datetime-local"
                        value={formData.start_time}
                        onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="end_time">End Time *</Label>
                      <Input
                        id="end_time"
                        type="datetime-local"
                        value={formData.end_time}
                        onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit">{editingEntry ? "Update" : "Add Entry"}</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Upcoming Classes */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Upcoming Classes ({upcomingEntries.length})
          </h2>
          {upcomingEntries.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No upcoming classes. Add your first class to get started!
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3">
              {sortEntries(upcomingEntries).map((entry) => (
                <Card key={entry.id} className="hover:border-primary/50 transition-colors">
                  <CardContent className="flex items-center gap-4 py-4">
                    <Checkbox
                      checked={selectedEntries.includes(entry.id)}
                      onCheckedChange={() => toggleSelectEntry(entry.id)}
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground truncate">{entry.class_name}</h3>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {format(parseISO(entry.start_time), "MMM d, h:mm a")} - {format(parseISO(entry.end_time), "h:mm a")}
                        </span>
                        {entry.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {entry.location}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(entry)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(entry.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Past Classes */}
        {pastEntries.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold text-muted-foreground mb-4">
              Past Classes ({pastEntries.length})
            </h2>
            <div className="grid gap-3 opacity-60">
              {sortEntries(pastEntries).map((entry) => (
                <Card key={entry.id}>
                  <CardContent className="flex items-center gap-4 py-4">
                    <Checkbox
                      checked={selectedEntries.includes(entry.id)}
                      onCheckedChange={() => toggleSelectEntry(entry.id)}
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground truncate">{entry.class_name}</h3>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {format(parseISO(entry.start_time), "MMM d, h:mm a")}
                        </span>
                        {entry.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {entry.location}
                          </span>
                        )}
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(entry.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Bulk Delete Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Selected Entries</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete {selectedEntries.length} entries? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleBulkDelete}>
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>

      <Footer />
    </div>
  );
};

export default Timetable;
