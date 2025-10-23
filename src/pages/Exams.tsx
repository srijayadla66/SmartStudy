import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowLeft, Plus, Calendar, BookOpen, Clock, Pencil, Trash2, AlertCircle } from "lucide-react";
import { format, differenceInDays, addDays, isSameDay, parseISO } from "date-fns";

interface Exam {
  id: string;
  subject: string;
  exam_date: string;
  study_hours_per_day: number;
  urgency_level: string;
  knowledge_level: number;
  learning_type: string;
  recommended_hours: number | null;
  created_at: string;
}

interface StudyPlan {
  id: string;
  exam_id: string;
  date: string;
  start_time: string;
  end_time: string;
  subject: string;
  type: string;
}

const Exams = () => {
  const { user } = useAuth();
  const [exams, setExams] = useState<Exam[]>([]);
  const [studyPlans, setStudyPlans] = useState<{ [key: string]: StudyPlan[] }>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [examDate, setExamDate] = useState("");
  const [studyHours, setStudyHours] = useState("4");
  const [urgencyLevel, setUrgencyLevel] = useState("normal");
  const [knowledgeLevel, setKnowledgeLevel] = useState("50");
  const [learningType, setLearningType] = useState("learning");
  const [recommendedHours, setRecommendedHours] = useState<number | null>(null);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);

  useEffect(() => {
    fetchExamsAndPlans();
  }, [user]);

  const fetchExamsAndPlans = async () => {
    if (!user) return;

    const { data: examsData, error: examsError } = await supabase
      .from("exams")
      .select("*")
      .eq("user_id", user.id)
      .order("exam_date", { ascending: true });

    if (examsError) {
      toast.error("Failed to load exams");
    } else {
      setExams(examsData || []);

      // Fetch study plans for each exam
      const plansData: { [key: string]: StudyPlan[] } = {};
      for (const exam of examsData || []) {
        const { data } = await supabase
          .from("study_plans")
          .select("*")
          .eq("exam_id", exam.id)
          .order("date", { ascending: true });

        if (data) {
          plansData[exam.id] = data;
        }
      }
      setStudyPlans(plansData);
    }
    setIsLoading(false);
  };

  const calculateRecommendedHours = (
    knowledgePct: number,
    type: string,
    urgency: string,
    daysLeft: number
  ): number => {
    let baseHours = 4;

    // Adjust based on knowledge level
    if (knowledgePct < 30) baseHours = 6;
    else if (knowledgePct < 50) baseHours = 5;
    else if (knowledgePct < 70) baseHours = 4;
    else baseHours = 3;

    // Adjust based on learning type
    if (type === "learning") baseHours += 1;

    // Adjust based on urgency
    if (urgency === "critical") baseHours += 2;
    else if (urgency === "high") baseHours += 1;
    else if (urgency === "low") baseHours -= 1;

    // Adjust based on time available
    if (daysLeft < 7) baseHours += 1;
    else if (daysLeft < 3) baseHours += 2;

    return Math.max(2, Math.min(12, baseHours)); // Keep between 2-12 hours
  };

  const generateStudyPlan = async (exam: Exam): Promise<StudyPlan[]> => {
    const daysLeft = differenceInDays(new Date(exam.exam_date), new Date());
    if (daysLeft <= 0) return [];

    // Fetch all existing study plans to avoid conflicts
    const { data: allExistingPlans } = await supabase
      .from("study_plans")
      .select("*")
      .eq("user_id", user!.id)
      .neq("exam_id", exam.id);

    const existingPlans = allExistingPlans || [];

    // Create a map of occupied time slots: date -> hour -> boolean
    const occupiedSlots = new Map<string, Set<number>>();
    existingPlans.forEach((plan) => {
      const dateKey = format(parseISO(plan.date), "yyyy-MM-dd");
      if (!occupiedSlots.has(dateKey)) {
        occupiedSlots.set(dateKey, new Set());
      }
      const startHour = parseInt(plan.start_time.split(":")[0]);
      const endHour = parseInt(plan.end_time.split(":")[0]);
      for (let h = startHour; h < endHour; h++) {
        occupiedSlots.get(dateKey)!.add(h);
      }
    });

    const hoursPerDay = exam.study_hours_per_day;
    const plans: StudyPlan[] = [];
    let currentDate = new Date();

    for (let day = 0; day < daysLeft; day++) {
      const date = addDays(currentDate, day);
      const dateKey = format(date, "yyyy-MM-dd");
      const occupied = occupiedSlots.get(dateKey) || new Set();

      let remainingHours = hoursPerDay;
      let currentHour = 9; // Start at 9 AM

      while (remainingHours > 0 && currentHour < 22) {
        // Find next available slot
        while (occupied.has(currentHour) && currentHour < 22) {
          currentHour++;
        }

        if (currentHour >= 22) break; // No more slots available today

        const sessionLength = Math.min(remainingHours, 1); // 1 hour study sessions
        const startTime = `${currentHour.toString().padStart(2, "0")}:00`;
        const endTime = `${(currentHour + sessionLength).toString().padStart(2, "0")}:00`;

        plans.push({
          id: `temp-${date.toISOString()}-${currentHour}`,
          exam_id: exam.id,
          date: date.toISOString(),
          start_time: startTime,
          end_time: endTime,
          subject: exam.subject,
          type: "study",
        });

        // Mark this slot as occupied for this exam too
        occupied.add(currentHour);
        currentHour += sessionLength;
        remainingHours -= sessionLength;

        // Add break after 1 hour of study if there's more time
        if (remainingHours > 0 && currentHour < 22) {
          const breakEnd = currentHour + 0.167; // 10-minute break
          plans.push({
            id: `temp-break-${date.toISOString()}-${currentHour}`,
            exam_id: exam.id,
            date: date.toISOString(),
            start_time: `${currentHour.toString().padStart(2, "0")}:00`,
            end_time: `${Math.floor(breakEnd).toString().padStart(2, "0")}:10`,
            subject: exam.subject,
            type: "break",
          });
          currentHour = Math.ceil(breakEnd);
        }
      }
    }

    return plans;
  };

  const addExam = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) return;

    const daysLeft = differenceInDays(new Date(examDate), new Date());
    const recommended = calculateRecommendedHours(
      parseFloat(knowledgeLevel),
      learningType,
      urgencyLevel,
      daysLeft
    );

    if (editingExam) {
      // Update existing exam
      const { data: examData, error: examError } = await supabase
        .from("exams")
        .update({
          subject,
          exam_date: examDate,
          study_hours_per_day: parseFloat(studyHours),
          urgency_level: urgencyLevel,
          knowledge_level: parseFloat(knowledgeLevel),
          learning_type: learningType,
          recommended_hours: recommended,
        })
        .eq("id", editingExam.id)
        .select()
        .single();

      if (examError) {
        toast.error("Failed to update exam");
        return;
      }

      // Delete old study plans
      await supabase.from("study_plans").delete().eq("exam_id", editingExam.id);

      // Generate new study plan
      const plans = await generateStudyPlan({
        ...examData,
        study_hours_per_day: parseFloat(studyHours),
        urgency_level: urgencyLevel,
        knowledge_level: parseFloat(knowledgeLevel),
        learning_type: learningType,
        recommended_hours: recommended,
      });

      // Save new study plans
      const { error: plansError } = await supabase.from("study_plans").insert(
        plans.map((plan) => ({
          exam_id: examData.id,
          user_id: user.id,
          date: plan.date,
          start_time: plan.start_time,
          end_time: plan.end_time,
          subject: plan.subject,
          type: plan.type,
        }))
      );

      if (plansError) {
        toast.error("Failed to regenerate study plan");
      } else {
        toast.success("Exam updated and study plan regenerated!");
        resetForm();
        fetchExamsAndPlans();
      }
    } else {
      // Add new exam
      const { data: examData, error: examError } = await supabase
        .from("exams")
        .insert({
          user_id: user.id,
          subject,
          exam_date: examDate,
          study_hours_per_day: parseFloat(studyHours),
          urgency_level: urgencyLevel,
          knowledge_level: parseFloat(knowledgeLevel),
          learning_type: learningType,
          recommended_hours: recommended,
        })
        .select()
        .single();

      if (examError) {
        toast.error("Failed to add exam");
        return;
      }

      // Generate study plan
      const plans = await generateStudyPlan({
        ...examData,
        study_hours_per_day: parseFloat(studyHours),
        urgency_level: urgencyLevel,
        knowledge_level: parseFloat(knowledgeLevel),
        learning_type: learningType,
        recommended_hours: recommended,
      });

      // Save study plans to database
      const { error: plansError } = await supabase.from("study_plans").insert(
        plans.map((plan) => ({
          exam_id: examData.id,
          user_id: user.id,
          date: plan.date,
          start_time: plan.start_time,
          end_time: plan.end_time,
          subject: plan.subject,
          type: plan.type,
        }))
      );

      if (plansError) {
        toast.error("Failed to generate study plan");
      } else {
        toast.success("Exam and study plan created!");
        resetForm();
        fetchExamsAndPlans();
      }
    }
  };

  const deleteExam = async (examId: string) => {
    // Delete study plans first
    await supabase.from("study_plans").delete().eq("exam_id", examId);

    // Delete exam
    const { error } = await supabase.from("exams").delete().eq("id", examId);

    if (error) {
      toast.error("Failed to delete exam");
    } else {
      toast.success("Exam deleted successfully!");
      fetchExamsAndPlans();
    }
  };

  const startEdit = (exam: Exam) => {
    setEditingExam(exam);
    setSubject(exam.subject);
    setExamDate(exam.exam_date);
    setStudyHours(exam.study_hours_per_day.toString());
    setUrgencyLevel(exam.urgency_level);
    setKnowledgeLevel(exam.knowledge_level.toString());
    setLearningType(exam.learning_type);
    setIsOpen(true);
  };

  const resetForm = () => {
    setSubject("");
    setExamDate("");
    setStudyHours("4");
    setUrgencyLevel("normal");
    setKnowledgeLevel("50");
    setLearningType("learning");
    setRecommendedHours(null);
    setEditingExam(null);
    setIsOpen(false);
  };

  // Calculate recommended hours when inputs change
  const handleInputChange = () => {
    if (examDate && knowledgeLevel && learningType && urgencyLevel) {
      const daysLeft = differenceInDays(new Date(examDate), new Date());
      if (daysLeft > 0) {
        const recommended = calculateRecommendedHours(
          parseFloat(knowledgeLevel),
          learningType,
          urgencyLevel,
          daysLeft
        );
        setRecommendedHours(recommended);
      }
    }
  };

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
                Add Exam
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingExam ? "Edit Exam" : "Add New Exam"}</DialogTitle>
                <DialogDescription>
                  {editingExam ? "Update your exam details and regenerate study plan" : "Create a smart study schedule for your exam"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={addExam} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g., Mathematics, Physics"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="exam-date">Exam Date</Label>
                  <Input
                    id="exam-date"
                    type="date"
                    value={examDate}
                    onChange={(e) => {
                      setExamDate(e.target.value);
                      setTimeout(handleInputChange, 0);
                    }}
                    min={format(new Date(), "yyyy-MM-dd")}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="urgency">How urgent is this exam?</Label>
                  <Select 
                    value={urgencyLevel} 
                    onValueChange={(value) => {
                      setUrgencyLevel(value);
                      setTimeout(handleInputChange, 0);
                    }}
                  >
                    <SelectTrigger id="urgency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low - I have plenty of time</SelectItem>
                      <SelectItem value="normal">Normal - Standard preparation</SelectItem>
                      <SelectItem value="high">High - Need focused study</SelectItem>
                      <SelectItem value="critical">Critical - Exam is very soon!</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="knowledge">How much do you know? ({knowledgeLevel}%)</Label>
                  <Input
                    id="knowledge"
                    type="range"
                    min="0"
                    max="100"
                    step="10"
                    value={knowledgeLevel}
                    onChange={(e) => {
                      setKnowledgeLevel(e.target.value);
                      setTimeout(handleInputChange, 0);
                    }}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Nothing</span>
                    <span>Some basics</span>
                    <span>Most of it</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type">Are you learning or revising?</Label>
                  <Select 
                    value={learningType} 
                    onValueChange={(value) => {
                      setLearningType(value);
                      setTimeout(handleInputChange, 0);
                    }}
                  >
                    <SelectTrigger id="type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="learning">Learning from scratch</SelectItem>
                      <SelectItem value="revising">Revising what I know</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {recommendedHours !== null && (
                  <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="mt-0.5 h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium text-primary">Recommended: {recommendedHours} hours/day</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Based on your knowledge level, urgency, and time available
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="study-hours">Study Hours Per Day</Label>
                  <Input
                    id="study-hours"
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="12"
                    value={studyHours}
                    onChange={(e) => setStudyHours(e.target.value)}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    You can adjust this based on your schedule
                  </p>
                </div>
                
                <Button type="submit" className="w-full">
                  {editingExam ? "Update & Regenerate Plan" : "Generate Study Plan"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold">Your Exams</h1>
          <p className="text-muted-foreground">
            Plan your study schedule smartly
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : exams.length === 0 ? (
          <Card className="shadow-card">
            <CardContent className="py-12 text-center">
              <BookOpen className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground">
                No exams added yet. Add one to generate a study plan!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {exams.map((exam) => {
              const daysLeft = differenceInDays(new Date(exam.exam_date), new Date());
              const plans = studyPlans[exam.id] || [];

              return (
                <Card key={exam.id} className="shadow-card">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-2xl">{exam.subject}</CardTitle>
                        <CardDescription className="mt-2 flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {format(new Date(exam.exam_date), "PPP")}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {exam.study_hours_per_day}h/day
                          </span>
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        {daysLeft > 0 && (
                          <div className="rounded-lg bg-primary/10 px-3 py-2 text-center">
                            <div className="text-2xl font-bold text-primary">{daysLeft}</div>
                            <div className="text-xs text-muted-foreground">days left</div>
                          </div>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => startEdit(exam)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteExam(exam.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <h3 className="mb-4 font-semibold">Study Schedule</h3>
                    {plans.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No schedule available</p>
                    ) : (
                      <div className="space-y-4">
                        {Object.entries(
                          plans.reduce((acc, plan) => {
                            const date = format(new Date(plan.date), "PPP");
                            if (!acc[date]) acc[date] = [];
                            acc[date].push(plan);
                            return acc;
                          }, {} as { [key: string]: StudyPlan[] })
                        )
                          .slice(0, 3)
                          .map(([date, dayPlans]) => (
                            <div key={date} className="rounded-lg border bg-muted/50 p-4">
                              <h4 className="mb-3 font-medium">{date}</h4>
                              <div className="space-y-2">
                                {dayPlans.map((plan) => (
                                  <div
                                    key={plan.id}
                                    className={`flex items-center gap-3 rounded p-2 text-sm ${
                                      plan.type === "break"
                                        ? "bg-secondary/50 text-secondary-foreground"
                                        : "bg-primary/10 text-foreground"
                                    }`}
                                  >
                                    <span className="font-medium">
                                      {plan.start_time} - {plan.end_time}
                                    </span>
                                    <span>
                                      {plan.type === "break" ? "Break" : plan.subject}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        {plans.length > 10 && (
                          <p className="text-center text-sm text-muted-foreground">
                            + {plans.length - 10} more sessions
                          </p>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default Exams;
