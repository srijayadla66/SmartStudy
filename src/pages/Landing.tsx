import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Calendar, CheckCircle2, Brain, TrendingUp } from "lucide-react";

const Landing = () => {
  return (
    <div className="min-h-screen bg-gradient-hero">
      <nav className="border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">Smart Study Scheduler</span>
          </div>
          <Link to="/auth">
            <Button>Get Started</Button>
          </Link>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-16">
        <section className="mb-20 text-center">
          <h1 className="mb-6 text-5xl font-bold tracking-tight sm:text-6xl">
            Master Your Study Time,
            <span className="bg-gradient-primary bg-clip-text text-transparent"> Ace Your Exams</span>
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-xl text-muted-foreground">
            Smart Study Scheduler helps students organize tasks, plan exams efficiently,
            and generate intelligent study schedules based on your available time.
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/auth">
              <Button size="lg" className="shadow-elevated">
                Start Planning Free
              </Button>
            </Link>
          </div>
        </section>

        <section className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border bg-card p-6 shadow-card transition-all hover:shadow-elevated">
            <CheckCircle2 className="mb-4 h-10 w-10 text-primary" />
            <h3 className="mb-2 text-xl font-semibold">Task Management</h3>
            <p className="text-muted-foreground">
              Track assignments and projects with automatic priority sorting based on deadlines.
            </p>
          </div>

          <div className="rounded-xl border bg-card p-6 shadow-card transition-all hover:shadow-elevated">
            <Calendar className="mb-4 h-10 w-10 text-primary" />
            <h3 className="mb-2 text-xl font-semibold">Smart Scheduling</h3>
            <p className="text-muted-foreground">
              Generate personalized study plans that adapt to your available hours each day.
            </p>
          </div>

          <div className="rounded-xl border bg-card p-6 shadow-card transition-all hover:shadow-elevated">
            <Brain className="mb-4 h-10 w-10 text-primary" />
            <h3 className="mb-2 text-xl font-semibold">Break Management</h3>
            <p className="text-muted-foreground">
              Automatic break scheduling every 45-60 minutes to maximize focus and retention.
            </p>
          </div>

          <div className="rounded-xl border bg-card p-6 shadow-card transition-all hover:shadow-elevated">
            <TrendingUp className="mb-4 h-10 w-10 text-primary" />
            <h3 className="mb-2 text-xl font-semibold">Progress Tracking</h3>
            <p className="text-muted-foreground">
              Mark tasks as completed and track your study progress throughout exam preparation.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Landing;
