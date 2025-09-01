import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/auth-context";
import { Header } from "@/components/layout/header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { WelcomeCard } from "@/components/dashboard/welcome-card";
import { MoodChat } from "@/components/dashboard/mood-chat";
import { HabitTracker } from "@/components/dashboard/habit-tracker";
import { FinancialTracker } from "@/components/dashboard/financial-tracker";
import { MoodCheck } from "@/components/dashboard/mood-check";
import { CommunityGroups } from "@/components/dashboard/community-groups";
import { WeeklyProgress } from "@/components/dashboard/weekly-progress";
import { QuickActions } from "@/components/dashboard/quick-actions";

export default function Home() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading && !user) {
      setLocation("/auth");
    }
  }, [user, loading, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background pb-20 lg:pb-0">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <WelcomeCard />
            <MoodChat />
            <HabitTracker />
            <FinancialTracker />
          </div>

          {/* Right Column: Sidebar */}
          <div className="space-y-6">
            <MoodCheck />
            <CommunityGroups />
            <WeeklyProgress />
            <QuickActions />
          </div>
        </div>
      </main>
      
      <BottomNav />
    </div>
  );
}
