import { useState } from "react";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/context/auth-context";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const moodEmojis = [
  { value: 1, emoji: "😢", label: "Very Sad" },
  { value: 2, emoji: "😕", label: "Sad" },
  { value: 3, emoji: "😐", label: "Neutral" },
  { value: 4, emoji: "😊", label: "Good" },
  { value: 5, emoji: "😄", label: "Excellent" },
];

export function MoodCheck() {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: moodStats } = useQuery<{average: number; count: number} | null>({
    queryKey: ["/api/mood", user?.id, "stats"],
    enabled: !!user?.id,
  });

  const moodMutation = useMutation({
    mutationFn: async (rating: number) => {
      const response = await apiRequest("POST", "/api/mood", {
        userId: user?.id,
        rating,
        notes: `Mood check: ${moodEmojis.find(m => m.value === rating)?.label}`,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mood", user?.id] });
      toast({
        title: "Mood recorded",
        description: "Thanks for checking in! Your mood has been tracked.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record mood. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleMoodSelect = (mood: number) => {
    setSelectedMood(mood);
    moodMutation.mutate(mood);
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4" data-testid="text-mood-title">
        Quick Mood Check
      </h3>
      
      <div className="flex justify-between items-center mb-4">
        {moodEmojis.map((mood) => (
          <button
            key={mood.value}
            className={`w-10 h-10 text-2xl hover:scale-110 transition-transform rounded-full ${
              selectedMood === mood.value ? 'bg-primary/20' : ''
            }`}
            onClick={() => handleMoodSelect(mood.value)}
            disabled={moodMutation.isPending}
            data-testid={`button-mood-${mood.value}`}
          >
            {mood.emoji}
          </button>
        ))}
      </div>
      
      <div className="text-center">
        <p className="text-sm text-muted-foreground mb-2" data-testid="text-current-mood">
          {selectedMood ? `Current: ${moodEmojis.find(m => m.value === selectedMood)?.label} ${moodEmojis.find(m => m.value === selectedMood)?.emoji}` : 'Select your mood'}
        </p>
        <p className="text-xs text-muted-foreground" data-testid="text-mood-average">
          {moodStats ? `7-day average: ${moodStats.average}/5` : 'No data yet'}
        </p>
      </div>
    </Card>
  );
}
