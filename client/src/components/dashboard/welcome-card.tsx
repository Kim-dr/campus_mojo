import { Card } from "@/components/ui/card";
import { useAuth } from "@/context/auth-context";

export function WelcomeCard() {
  const { user } = useAuth();
  
  const currentDate = new Date();
  const timeOfDay = currentDate.getHours() < 12 ? 'morning' : 
                  currentDate.getHours() < 18 ? 'afternoon' : 'evening';
  const emoji = timeOfDay === 'morning' ? '🌅' : timeOfDay === 'afternoon' ? '☀️' : '🌙';
  
  const firstName = user?.fullName?.split(' ')[0] || 'Student';
  
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground" data-testid="text-welcome-greeting">
            Good {timeOfDay}, {firstName}! {emoji}
          </h2>
          <p className="text-muted-foreground" data-testid="text-welcome-subtitle">
            How are you feeling today?
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground" data-testid="text-current-date">
            {currentDate.toLocaleDateString('en-US', { 
              weekday: 'long', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
          <p className="text-xs text-muted-foreground" data-testid="text-tracking-days">
            Day 23 of tracking
          </p>
        </div>
      </div>
    </Card>
  );
}
