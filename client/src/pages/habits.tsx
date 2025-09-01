import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/auth-context";
import { Header } from "@/components/layout/header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import { Bed, Activity, Droplets, Brain, Calendar } from "lucide-react";
import type { HabitTracking } from "@shared/schema";

export default function Habits() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading && !user) {
      setLocation("/auth");
    }
  }, [user, loading, setLocation]);

  const { data: habitStats } = useQuery<HabitTracking[]>({
    queryKey: ["/api/habits", user?.id, "stats"],
    enabled: !!user?.id,
    select: (data) => data || [],
  });

  // Ensure habitStats is always an array
  const safeHabitStats = habitStats || [];

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading habits...</p>
        </div>
      </div>
    );
  }

  const habits = [
    {
      name: "Sleep",
      icon: <Bed className="text-primary" size={20} />,
      goal: 8,
      unit: "hours",
      current: safeHabitStats[safeHabitStats.length - 1]?.sleepHours || 0,
    },
    {
      name: "Exercise",
      icon: <Activity className="text-secondary" size={20} />,
      goal: 30,
      unit: "minutes",
      current: safeHabitStats[safeHabitStats.length - 1]?.exerciseMinutes || 0,
    },
    {
      name: "Water",
      icon: <Droplets className="text-primary" size={20} />,
      goal: 8,
      unit: "glasses",
      current: safeHabitStats[safeHabitStats.length - 1]?.waterGlasses || 0,
    },
    {
      name: "Meditation",
      icon: <Brain className="text-accent" size={20} />,
      goal: 20,
      unit: "minutes",
      current: safeHabitStats[safeHabitStats.length - 1]?.meditationMinutes || 0,
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-20 lg:pb-0">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-habits-title">
            Habit Tracking
          </h1>
          <p className="text-muted-foreground" data-testid="text-habits-subtitle">
            Monitor your daily wellness habits and build healthy routines
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {habits.map((habit, index) => (
            <Card key={habit.name} className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                {habit.icon}
                <h3 className="text-lg font-semibold text-foreground">{habit.name}</h3>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium text-foreground" data-testid={`text-habit-progress-${index}`}>
                    {habit.current} / {habit.goal} {habit.unit}
                  </span>
                </div>
                <Progress 
                  value={(habit.current / habit.goal) * 100} 
                  className="h-2"
                  data-testid={`progress-habit-${index}`}
                />
              </div>
              
              <Button className="w-full mt-4" size="sm" data-testid={`button-update-${habit.name.toLowerCase()}`}>
                Update {habit.name}
              </Button>
            </Card>
          ))}
        </div>

        <Card className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Calendar className="text-primary" size={20} />
            <h3 className="text-lg font-semibold text-foreground">Weekly Overview</h3>
          </div>
          
          <div className="text-center py-8">
            <p className="text-muted-foreground" data-testid="text-chart-placeholder">
              Weekly habit trends chart will be displayed here
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Track your progress over time to build lasting healthy habits
            </p>
          </div>
        </Card>
      </main>
      
      <BottomNav />
    </div>
  );
}
