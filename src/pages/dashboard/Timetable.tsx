import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2, Edit2, Calendar, Clock, MapPin, ArrowUpDown, Upload, Repeat, ChevronLeft, ChevronRight } from "lucide-react";
import { format, isBefore, parseISO, addWeeks, addDays, getDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths, subWeeks } from "date-fns";

interface TimetableEntry {
  id: string;
  class_name: string;
  location: string | null;
  start_time: string;
  end_time: string;
  is_recurring: boolean;
  recurrence_pattern: string | null;
  recurrence_days: number[] | null;
}

const DAYS_OF_WEEK = [
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
  { value: 0, label: "Sun" },
];

const Timetable = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [entries, setEntries] = useState<TimetableEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TimetableEntry | null>(null);
  const [selectedEntries, setSelectedEntries] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<"chronological" | "alphabetical">("chronological");
  const [viewMode, setViewMode] = useState<"day" | "week" | "month">("week");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [importedEvents, setImportedEvents] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    class_name: "",
    location: "",
    start_time: "",
    end_time: "",
    is_recurring: false,
    recurrence_pattern: "weekly",
    recurrence_days: [] as number[],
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
      toast({ title: "Error loading timetable", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.class_name || !formData.start_time || !formData.end_time) {
      toast({ title: "Please fill required fields", variant: "destructive" });
      return;
    }

    try {
      const entryData = {
        class_name: formData.class_name,
        location: formData.location || null,
        start_time: formData.start_time,
        end_time: formData.end_time,
        is_recurring: formData.is_recurring,
        recurrence_pattern: formData.is_recurring ? formData.recurrence_pattern : null,
        recurrence_days: formData.is_recurring && formData.recurrence_days.length > 0 
          ? formData.recurrence_days 
          : null,
      };

      if (editingEntry) {
        const { error } = await supabase
          .from("timetable_entries")
          .update(entryData)
          .eq("id", editingEntry.id);

        if (error) throw error;
        toast({ title: "Entry updated!" });
      } else {
        const { error } = await supabase.from("timetable_entries").insert({
          user_id: user?.id,
          ...entryData,
        });

        if (error) throw error;

        // Generate recurring entries if needed
        if (formData.is_recurring && formData.recurrence_days.length > 0) {
          await generateRecurringEntries(entryData);
        }

        toast({ title: "Entry added!" });
      }

      setDialogOpen(false);
      resetForm();
      fetchEntries();
    } catch (error) {
      toast({ title: "Error saving entry", variant: "destructive" });
    }
  };

  const generateRecurringEntries = async (baseEntry: any) => {
    const entries = [];
    const startDate = parseISO(baseEntry.start_time);
    const endDate = parseISO(baseEntry.end_time);
    const duration = endDate.getTime() - startDate.getTime();

    // Generate for next 12 weeks
    for (let week = 1; week <= 12; week++) {
      for (const day of formData.recurrence_days) {
        const currentDay = getDay(startDate);
        let daysToAdd = day - currentDay;
        if (daysToAdd <= 0) daysToAdd += 7;
        
        const newStart = addWeeks(addDays(startDate, daysToAdd), week - 1);
        const newEnd = new Date(newStart.getTime() + duration);

        entries.push({
          user_id: user?.id,
          class_name: baseEntry.class_name,
          location: baseEntry.location,
          start_time: newStart.toISOString(),
          end_time: newEnd.toISOString(),
          is_recurring: true,
          recurrence_pattern: baseEntry.recurrence_pattern,
          recurrence_days: baseEntry.recurrence_days,
        });
      }
    }

    if (entries.length > 0) {
      await supabase.from("timetable_entries").insert(entries);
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
      toast({ title: "Error deleting entry", variant: "destructive" });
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
      toast({ title: "Error deleting entries", variant: "destructive" });
    }
  };

  const resetForm = () => {
    setFormData({
      class_name: "",
      location: "",
      start_time: "",
      end_time: "",
      is_recurring: false,
      recurrence_pattern: "weekly",
      recurrence_days: [],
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
      is_recurring: entry.is_recurring,
      recurrence_pattern: entry.recurrence_pattern || "weekly",
      recurrence_days: entry.recurrence_days || [],
    });
    setDialogOpen(true);
  };

  const toggleSelectEntry = (id: string) => {
    setSelectedEntries((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  const toggleRecurrenceDay = (day: number) => {
    setFormData((prev) => ({
      ...prev,
      recurrence_days: prev.recurrence_days.includes(day)
        ? prev.recurrence_days.filter((d) => d !== day)
        : [...prev.recurrence_days, day],
    }));
  };

  // ICS file parsing
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      
      if (file.name.endsWith(".ics")) {
        parseICSFile(content);
      } else if (file.name.endsWith(".pdf")) {
        toast({ title: "PDF parsing coming soon", description: "For now, please use ICS files from your calendar app." });
      }
    };
    reader.readAsText(file);
  };

  const parseICSFile = (content: string) => {
    const events: any[] = [];
    const lines = content.split("\n");
    let currentEvent: any = null;

    for (const line of lines) {
      const trimmed = line.trim();
      
      if (trimmed === "BEGIN:VEVENT") {
        currentEvent = {};
      } else if (trimmed === "END:VEVENT" && currentEvent) {
        if (currentEvent.summary && currentEvent.dtstart) {
          events.push({
            class_name: currentEvent.summary,
            location: currentEvent.location || "",
            start_time: parseICSDate(currentEvent.dtstart),
            end_time: parseICSDate(currentEvent.dtend || currentEvent.dtstart),
            selected: true,
          });
        }
        currentEvent = null;
      } else if (currentEvent) {
        if (trimmed.startsWith("SUMMARY:")) {
          currentEvent.summary = trimmed.slice(8);
        } else if (trimmed.startsWith("LOCATION:")) {
          currentEvent.location = trimmed.slice(9);
        } else if (trimmed.startsWith("DTSTART")) {
          currentEvent.dtstart = trimmed.split(":").pop();
        } else if (trimmed.startsWith("DTEND")) {
          currentEvent.dtend = trimmed.split(":").pop();
        }
      }
    }

    setImportedEvents(events);
    if (events.length > 0) {
      setImportDialogOpen(true);
    } else {
      toast({ title: "No events found in file", variant: "destructive" });
    }
  };

  const parseICSDate = (dateStr: string): string => {
    try {
      // Handle YYYYMMDDTHHMMSS format
      const year = dateStr.slice(0, 4);
      const month = dateStr.slice(4, 6);
      const day = dateStr.slice(6, 8);
      const hour = dateStr.slice(9, 11) || "00";
      const minute = dateStr.slice(11, 13) || "00";
      
      return `${year}-${month}-${day}T${hour}:${minute}`;
    } catch {
      return new Date().toISOString().slice(0, 16);
    }
  };

  const importSelectedEvents = async () => {
    const selected = importedEvents.filter((e) => e.selected);
    if (selected.length === 0) {
      toast({ title: "No events selected", variant: "destructive" });
      return;
    }

    try {
      const entriesToInsert = selected.map((e) => ({
        user_id: user?.id,
        class_name: e.class_name,
        location: e.location || null,
        start_time: e.start_time,
        end_time: e.end_time,
      }));

      const { error } = await supabase.from("timetable_entries").insert(entriesToInsert);
      if (error) throw error;

      toast({ title: `${selected.length} events imported!` });
      setImportDialogOpen(false);
      setImportedEvents([]);
      fetchEntries();
    } catch (error) {
      toast({ title: "Error importing events", variant: "destructive" });
    }
  };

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
              <Button variant="destructive" size="sm" onClick={() => setDeleteDialogOpen(true)}>
                <Trash2 className="h-4 w-4 mr-2" />
                Delete ({selectedEntries.length})
              </Button>
            )}

            {/* Import Button */}
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".ics,.pdf"
              onChange={handleFileUpload}
            />
            <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>

            <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Class
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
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

                  {/* Recurring Options */}
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-2">
                      <Repeat className="h-4 w-4 text-muted-foreground" />
                      <Label htmlFor="recurring" className="text-sm">Recurring Event</Label>
                    </div>
                    <Switch
                      id="recurring"
                      checked={formData.is_recurring}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_recurring: checked })}
                    />
                  </div>

                  {formData.is_recurring && (
                    <div className="space-y-3 p-3 rounded-lg border">
                      <Label className="text-sm">Repeat on days:</Label>
                      <div className="flex flex-wrap gap-2">
                        {DAYS_OF_WEEK.map((day) => (
                          <Button
                            key={day.value}
                            type="button"
                            variant={formData.recurrence_days.includes(day.value) ? "default" : "outline"}
                            size="sm"
                            onClick={() => toggleRecurrenceDay(day.value)}
                          >
                            {day.label}
                          </Button>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Will create entries for the next 12 weeks
                      </p>
                    </div>
                  )}

                  <DialogFooter>
                    <Button type="submit">{editingEntry ? "Update" : "Add Entry"}</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => {
              if (viewMode === "day") setCurrentDate(addDays(currentDate, -1));
              else if (viewMode === "week") setCurrentDate(subWeeks(currentDate, 1));
              else setCurrentDate(subMonths(currentDate, 1));
            }}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={() => {
              if (viewMode === "day") setCurrentDate(addDays(currentDate, 1));
              else if (viewMode === "week") setCurrentDate(addWeeks(currentDate, 1));
              else setCurrentDate(addMonths(currentDate, 1));
            }}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setCurrentDate(new Date())}>
              Today
            </Button>
          </div>
          <h2 className="text-lg font-semibold text-foreground">
            {viewMode === "day" && format(currentDate, "EEEE, MMMM d, yyyy")}
            {viewMode === "week" && `${format(startOfWeek(currentDate, { weekStartsOn: 1 }), "MMM d")} - ${format(endOfWeek(currentDate, { weekStartsOn: 1 }), "MMM d, yyyy")}`}
            {viewMode === "month" && format(currentDate, "MMMM yyyy")}
          </h2>
        </div>

        {/* Day View */}
        {viewMode === "day" && (
          <section className="mb-8">
            <div className="grid gap-3">
              {entries.filter(e => isSameDay(parseISO(e.start_time), currentDate)).length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No classes on this day
                  </CardContent>
                </Card>
              ) : (
                entries
                  .filter(e => isSameDay(parseISO(e.start_time), currentDate))
                  .sort((a, b) => parseISO(a.start_time).getTime() - parseISO(b.start_time).getTime())
                  .map((entry) => (
                    <Card key={entry.id} className="hover:border-primary/50 transition-colors">
                      <CardContent className="flex items-center gap-4 py-4">
                        <Checkbox
                          checked={selectedEntries.includes(entry.id)}
                          onCheckedChange={() => toggleSelectEntry(entry.id)}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium text-foreground truncate">{entry.class_name}</h3>
                            {entry.is_recurring && <Repeat className="h-3 w-3 text-muted-foreground" />}
                          </div>
                          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mt-1">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {format(parseISO(entry.start_time), "h:mm a")} - {format(parseISO(entry.end_time), "h:mm a")}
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
                  ))
              )}
            </div>
          </section>
        )}

        {/* Week View */}
        {viewMode === "week" && (
          <section className="mb-8">
            <div className="grid grid-cols-7 gap-2">
              {eachDayOfInterval({
                start: startOfWeek(currentDate, { weekStartsOn: 1 }),
                end: endOfWeek(currentDate, { weekStartsOn: 1 })
              }).map((day) => {
                const dayEntries = entries.filter(e => isSameDay(parseISO(e.start_time), day));
                const isToday = isSameDay(day, new Date());
                return (
                  <div key={day.toISOString()} className="min-h-[200px]">
                    <div className={`text-center p-2 rounded-t-lg ${isToday ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                      <div className="text-xs font-medium">{format(day, "EEE")}</div>
                      <div className="text-lg font-bold">{format(day, "d")}</div>
                    </div>
                    <div className="border border-t-0 rounded-b-lg p-1 space-y-1 min-h-[150px] bg-card">
                      {dayEntries
                        .sort((a, b) => parseISO(a.start_time).getTime() - parseISO(b.start_time).getTime())
                        .map((entry) => (
                          <div
                            key={entry.id}
                            className="p-2 rounded bg-primary/10 text-xs cursor-pointer hover:bg-primary/20 transition-colors"
                            onClick={() => openEditDialog(entry)}
                          >
                            <div className="font-medium truncate text-foreground">{entry.class_name}</div>
                            <div className="text-muted-foreground">
                              {format(parseISO(entry.start_time), "h:mm a")}
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Month View */}
        {viewMode === "month" && (
          <section className="mb-8">
            <div className="grid grid-cols-7 gap-1">
              {/* Header */}
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                <div key={day} className="text-center p-2 text-sm font-medium text-muted-foreground">
                  {day}
                </div>
              ))}
              {/* Days */}
              {(() => {
                const monthStart = startOfMonth(currentDate);
                const monthEnd = endOfMonth(currentDate);
                const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
                const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
                
                return eachDayOfInterval({ start: calendarStart, end: calendarEnd }).map((day) => {
                  const dayEntries = entries.filter(e => isSameDay(parseISO(e.start_time), day));
                  const isToday = isSameDay(day, new Date());
                  const isCurrentMonth = isSameMonth(day, currentDate);
                  
                  return (
                    <div
                      key={day.toISOString()}
                      className={`min-h-[100px] border rounded p-1 ${
                        !isCurrentMonth ? 'bg-muted/30 opacity-50' : 'bg-card'
                      }`}
                    >
                      <div className={`text-right text-sm mb-1 ${
                        isToday 
                          ? 'bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center ml-auto' 
                          : 'text-foreground'
                      }`}>
                        {format(day, "d")}
                      </div>
                      <div className="space-y-0.5">
                        {dayEntries.slice(0, 3).map((entry) => (
                          <div
                            key={entry.id}
                            className="text-xs p-1 rounded bg-primary/10 truncate cursor-pointer hover:bg-primary/20"
                            onClick={() => openEditDialog(entry)}
                          >
                            {entry.class_name}
                          </div>
                        ))}
                        {dayEntries.length > 3 && (
                          <div className="text-xs text-muted-foreground text-center">
                            +{dayEntries.length - 3} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                });
              })()}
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

        {/* Import Preview Dialog */}
        <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
          <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Import Events</DialogTitle>
              <DialogDescription>
                {importedEvents.length} events found. Select which ones to import.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              {importedEvents.map((event, index) => (
                <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <Checkbox
                    checked={event.selected}
                    onCheckedChange={(checked) => {
                      setImportedEvents((prev) =>
                        prev.map((e, i) => (i === index ? { ...e, selected: checked } : e))
                      );
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{event.class_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {event.start_time} {event.location && `• ${event.location}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setImportDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={importSelectedEvents}>
                Import Selected ({importedEvents.filter((e) => e.selected).length})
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
