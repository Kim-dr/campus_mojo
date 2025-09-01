import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Bed, Activity, Droplets, Brain, Plus, Minus } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";
import type { HabitTracking } from "@shared/schema";

interface HabitItemProps {
  icon: React.ReactNode;
  label: string;
  current: number;
  goal: number;
  unit: string;
  color: string;
  field: string;
  onUpdate: (field: string, value: number) => void;
}

function HabitItem({ icon, label, current, goal, unit, color, field, onUpdate }: HabitItemProps) {
  const progress = Math.min((current / goal) * 100, 100);
  const circumference = 2 * Math.PI * 20;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const handleIncrement = () => {
    onUpdate(field, current + 1);
  };

  const handleDecrement = () => {
    if (current > 0) {
      onUpdate(field, current - 1);
    }
  };

  return (
    <div className="text-center p-4 rounded-lg bg-muted">
      <div className="w-12 h-12 mx-auto mb-2 relative">
        <svg className="w-12 h-12 transform -rotate-90">
          <circle 
            cx="24" 
            cy="24" 
            r="20" 
            stroke="hsl(214 32% 91%)" 
            strokeWidth="4" 
            fill="none"
          />
          <circle 
            cx="24" 
            cy="24" 
            r="20" 
            stroke={color} 
            strokeWidth="4" 
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-500 ease-in-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          {icon}
        </div>
      </div>
      <p className="text-xs font-medium text-foreground">{label}</p>
      <p className="text-xs text-muted-foreground mb-2">
        {current}{unit} / {goal}{unit}
      </p>
      <div className="flex items-center justify-center space-x-2">
        <Button 
          size="sm" 
          variant="outline" 
          className="h-6 w-6 p-0"
          onClick={handleDecrement}
          disabled={current === 0}
          data-testid={`button-decrease-${field}`}
        >
          <Minus size={12} />
        </Button>
        <span className="text-sm font-medium min-w-[2rem] text-center" data-testid={`text-${field}-value`}>{current}</span>
        <Button 
          size="sm" 
          variant="outline" 
          className="h-6 w-6 p-0"
          onClick={handleIncrement}
          data-testid={`button-increase-${field}`}
        >
          <Plus size={12} />
        </Button>
      </div>
    </div>
  );
}

export function HabitTracker() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split('T')[0];

  const { data: todayHabits } = useQuery<HabitTracking | null>({
    queryKey: ["/api/habits", user?.id, today],
    enabled: !!user?.id,
  });

  const updateHabitMutation = useMutation({
    mutationFn: async (updates: Partial<HabitTracking>) => {
      const response = await fetch(`/api/habits/${user?.id}/${today}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (!response.ok) throw new Error('Failed to update habits');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits", user?.id, today] });
      queryClient.invalidateQueries({ queryKey: ["/api/habits", user?.id, "stats"] });
    }
  });

  const handleHabitUpdate = (field: string, value: number) => {
    const updates: any = {};
    updates[field] = value;
    updateHabitMutation.mutate(updates);
  };

  const habits = [
    {
      icon: <Bed className="text-primary" size={16} />,
      label: "Sleep",
      current: todayHabits?.sleepHours || 0,
      goal: 8,
      unit: "h",
      color: "hsl(160 84% 39%)",
      field: "sleepHours",
    },
    {
      icon: <Activity className="text-secondary" size={16} />,
      label: "Exercise",
      current: todayHabits?.exerciseMinutes || 0,
      goal: 30,
      unit: "min",
      color: "hsl(22 90% 52%)",
      field: "exerciseMinutes",
    },
    {
      icon: <Droplets className="text-primary" size={16} />,
      label: "Water",
      current: todayHabits?.waterGlasses || 0,
      goal: 8,
      unit: "",
      color: "hsl(160 84% 39%)",
      field: "waterGlasses",
    },
    {
      icon: <Brain className="text-accent" size={16} />,
      label: "Meditation",
      current: todayHabits?.meditationMinutes || 0,
      goal: 20,
      unit: "min",
      color: "hsl(217 91% 60%)",
      field: "meditationMinutes",
    },
  ];

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4" data-testid="text-habits-title">
        Today's Habits
      </h3>
      
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {habits.map((habit, index) => (
          <HabitItem key={habit.label} {...habit} onUpdate={handleHabitUpdate} />
        ))}
      </div>
      
      <div className="mt-4 p-3 rounded-lg bg-muted">
        <p className="text-sm text-center text-muted-foreground">
          {updateHabitMutation.isPending ? 'Saving...' : 'Use +/- buttons to track your daily habits'}
        </p>
      </div>
    </Card>
  );
}
