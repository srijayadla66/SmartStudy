import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/components/AuthProvider";
import { ClipboardList, Calendar, LogOut, Brain } from "lucide-react";

const Dashboard = () => {
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-hero">
      <nav className="border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">Smart Study Scheduler</span>
          </div>
          <Button variant="outline" onClick={signOut}>
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-16">
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-4xl font-bold">
            Welcome back, {user?.user_metadata?.full_name || "Student"}!
          </h1>
          <p className="text-xl text-muted-foreground">
            Choose what you'd like to manage today
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:gap-12">
          <Link to="/works" className="group">
            <Card className="h-full shadow-card transition-all hover:shadow-elevated hover:scale-105">
              <CardHeader>
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <ClipboardList className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-2xl">Works</CardTitle>
                <CardDescription className="text-base">
                  Manage your assignments, projects, and daily tasks with automatic priority sorting
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    Track all your work with deadlines
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    Emergency tasks highlighted in red
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    Mark tasks as completed
                  </li>
                </ul>
                <Button className="mt-6 w-full">
                  Manage Works
                </Button>
              </CardContent>
            </Card>
          </Link>

          <Link to="/exams" className="group">
            <Card className="h-full shadow-card transition-all hover:shadow-elevated hover:scale-105">
              <CardHeader>
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <Calendar className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-2xl">Exams</CardTitle>
                <CardDescription className="text-base">
                  Plan your exam preparation with smart study schedules tailored to your time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    Add subjects with exam dates
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    Smart time distribution
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    Automatic break scheduling
                  </li>
                </ul>
                <Button className="mt-6 w-full">
                  Plan Exams
                </Button>
              </CardContent>
            </Card>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
