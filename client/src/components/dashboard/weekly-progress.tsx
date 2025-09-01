import { Card } from "@/components/ui/card";
import { Trophy, Flame, Star } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useQuery } from "@tanstack/react-query";
import type { HabitTracking } from "@shared/schema";

export function WeeklyProgress() {
  const { user } = useAuth();

  const { data: habitStats } = useQuery<HabitTracking[]>({
    queryKey: ["/api/habits", user?.id, "stats"],
    enabled: !!user?.id,
    select: (data) => data || [],
  });

  // Use habitStats directly since it's guaranteed to be an array
  const safeHabitStats = habitStats || [];

  // Calculate progress metrics
  const sleepGoalDays = safeHabitStats.filter((stat) => (stat.sleepHours || 0) >= 7).length;
  const exerciseStreak = calculateStreak(safeHabitStats, 'exerciseMinutes', 20);
  const moodCheckIns = safeHabitStats.length;

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4" data-testid="text-progress-title">
        This Week's Progress
      </h3>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Trophy className="text-yellow-500" size={16} />
            <span className="text-sm text-foreground">Sleep Goal</span>
          </div>
          <span className="text-sm font-medium text-primary" data-testid="text-sleep-progress">
            {sleepGoalDays}/7 days
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Flame className="text-orange-500" size={16} />
            <span className="text-sm text-foreground">Exercise Streak</span>
          </div>
          <span className="text-sm font-medium text-secondary" data-testid="text-exercise-streak">
            {exerciseStreak} days
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Star className="text-blue-500" size={16} />
            <span className="text-sm text-foreground">Mood Check-ins</span>
          </div>
          <span className="text-sm font-medium text-accent" data-testid="text-mood-checkins">
            {moodCheckIns}/7 days
          </span>
        </div>
      </div>
      
      <div className="mt-4 p-3 rounded-lg bg-gradient-to-r from-primary to-primary/80 text-primary-foreground">
        <p className="text-sm font-medium" data-testid="text-progress-message">
          🎉 Great job this week!
        </p>
        <p className="text-xs opacity-90" data-testid="text-progress-encouragement">
          You're building healthy habits consistently.
        </p>
      </div>
    </Card>
  );
}

function calculateStreak(stats: HabitTracking[], field: keyof HabitTracking, threshold: number): number {
  if (!stats.length) return 0;
  
  let streak = 0;
  for (let i = stats.length - 1; i >= 0; i--) {
    const value = stats[i][field];
    if (typeof value === 'number' && value >= threshold) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}
