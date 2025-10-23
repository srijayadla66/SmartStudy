import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { ArrowLeft, Plus, Calendar, CheckCircle2, Clock, Pencil, Trash2 } from "lucide-react";
import { format, isPast, isToday, differenceInDays } from "date-fns";

interface Work {
  id: string;
  title: string;
  description: string | null;
  deadline: string;
  priority: string;
  status: string;
  created_at: string;
}

const Works = () => {
  const { user } = useAuth();
  const [works, setWorks] = useState<Work[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [editingWork, setEditingWork] = useState<Work | null>(null);

  useEffect(() => {
    fetchWorks();
  }, [user]);

  const fetchWorks = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("works")
      .select("*")
      .eq("user_id", user.id)
      .order("deadline", { ascending: true });

    if (error) {
      toast.error("Failed to load works");
    } else {
      setWorks(data || []);
    }
    setIsLoading(false);
  };

  const addWork = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) return;

    if (editingWork) {
      // Update existing work
      const { error } = await supabase
        .from("works")
        .update({
          title,
          description,
          deadline,
        })
        .eq("id", editingWork.id);

      if (error) {
        toast.error("Failed to update work");
      } else {
        toast.success("Work updated successfully!");
        resetForm();
        fetchWorks();
      }
    } else {
      // Add new work
      const { error } = await supabase.from("works").insert({
        user_id: user.id,
        title,
        description,
        deadline,
        priority: "normal",
        status: "pending",
      });

      if (error) {
        toast.error("Failed to add work");
      } else {
        toast.success("Work added successfully!");
        resetForm();
        fetchWorks();
      }
    }
  };

  const deleteWork = async (workId: string) => {
    const { error } = await supabase.from("works").delete().eq("id", workId);

    if (error) {
      toast.error("Failed to delete work");
    } else {
      toast.success("Work deleted successfully!");
      fetchWorks();
    }
  };

  const startEdit = (work: Work) => {
    setEditingWork(work);
    setTitle(work.title);
    setDescription(work.description || "");
    setDeadline(work.deadline);
    setIsOpen(true);
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setDeadline("");
    setEditingWork(null);
    setIsOpen(false);
  };

  const toggleComplete = async (work: Work) => {
    const newStatus = work.status === "completed" ? "pending" : "completed";

    const { error } = await supabase
      .from("works")
      .update({ status: newStatus })
      .eq("id", work.id);

    if (error) {
      toast.error("Failed to update work");
    } else {
      toast.success(newStatus === "completed" ? "Work completed!" : "Work marked as pending");
      fetchWorks();
    }
  };

  const getPriorityColor = (work: Work) => {
    if (work.status === "completed") return "secondary";
    const deadlineDate = new Date(work.deadline);
    if (isToday(deadlineDate) || isPast(deadlineDate)) return "urgent";
    const daysLeft = differenceInDays(deadlineDate, new Date());
    if (daysLeft <= 2) return "destructive";
    return "default";
  };

  const getPriorityLabel = (work: Work) => {
    if (work.status === "completed") return "Completed";
    const deadlineDate = new Date(work.deadline);
    if (isPast(deadlineDate)) return "Overdue";
    if (isToday(deadlineDate)) return "Due Today";
    const daysLeft = differenceInDays(deadlineDate, new Date());
    if (daysLeft === 1) return "Due Tomorrow";
    return `${daysLeft} days left`;
  };

  const pendingWorks = works.filter((w) => w.status === "pending");
  const completedWorks = works.filter((w) => w.status === "completed");

  return (
    <div className="min-h-screen bg-gradient-hero">
      <nav className="border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link to="/dashboard">
            <Button variant="ghost">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
          <Dialog open={isOpen} onOpenChange={(open) => {
            setIsOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Work
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingWork ? "Edit Work" : "Add New Work"}</DialogTitle>
                <DialogDescription>
                  {editingWork ? "Update your task details" : "Create a new task or assignment to track"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={addWork} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Assignment name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Additional details (optional)"
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deadline">Deadline</Label>
                  <Input
                    id="deadline"
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full">
                  {editingWork ? "Update Work" : "Add Work"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold">Your Works</h1>
          <p className="text-muted-foreground">
            Manage your tasks and assignments
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : (
          <div className="space-y-8">
            <div>
              <h2 className="mb-4 text-xl font-semibold">
                Pending Works ({pendingWorks.length})
              </h2>
              {pendingWorks.length === 0 ? (
                <Card className="shadow-card">
                  <CardContent className="py-12 text-center">
                    <Clock className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                    <p className="text-muted-foreground">
                      No pending works. Add one to get started!
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4">
                  {pendingWorks.map((work) => (
                    <Card key={work.id} className="shadow-card hover:shadow-elevated transition-shadow">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle>{work.title}</CardTitle>
                            {work.description && (
                              <CardDescription className="mt-2">
                                {work.description}
                              </CardDescription>
                            )}
                          </div>
                          <Badge variant={getPriorityColor(work)}>
                            {getPriorityLabel(work)}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            {format(new Date(work.deadline), "PPP")}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => startEdit(work)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteWork(work.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => toggleComplete(work)}
                            >
                              <CheckCircle2 className="mr-2 h-4 w-4" />
                              Mark Complete
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {completedWorks.length > 0 && (
              <div>
                <h2 className="mb-4 text-xl font-semibold">
                  Completed Works ({completedWorks.length})
                </h2>
                <div className="grid gap-4">
                  {completedWorks.map((work) => (
                    <Card key={work.id} className="opacity-75 shadow-card">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="line-through">{work.title}</CardTitle>
                            {work.description && (
                              <CardDescription className="mt-2">
                                {work.description}
                              </CardDescription>
                            )}
                          </div>
                          <Badge variant="secondary">Completed</Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            {format(new Date(work.deadline), "PPP")}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteWork(work.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => toggleComplete(work)}
                            >
                              Mark Pending
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Works;
