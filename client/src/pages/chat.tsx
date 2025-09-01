import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/auth-context";
import { Header } from "@/components/layout/header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { MoodChat } from "@/components/dashboard/mood-chat";
import { Card } from "@/components/ui/card";
import { MessageCircle, Sparkles } from "lucide-react";

export default function Chat() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading && !user) {
      setLocation("/auth");
    }
  }, [user, loading, setLocation]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20 lg:pb-0">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-chat-title">
            AI Wellness Assistant
          </h1>
          <p className="text-muted-foreground" data-testid="text-chat-subtitle">
            Chat with Mojo AI for personalized wellness support and guidance
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <MoodChat />
          </div>
          
          <div className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Sparkles className="text-accent" size={20} />
                <h3 className="font-semibold text-foreground">AI Features</h3>
              </div>
              
              <div className="space-y-3 text-sm">
                <div className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                  <p className="text-muted-foreground">
                    Mood sentiment analysis and personalized responses
                  </p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-secondary rounded-full mt-2"></div>
                  <p className="text-muted-foreground">
                    Habit insights and improvement suggestions
                  </p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-accent rounded-full mt-2"></div>
                  <p className="text-muted-foreground">
                    Non-diagnostic mental health support
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <MessageCircle className="text-primary" size={20} />
                <h3 className="font-semibold text-foreground">Privacy Notice</h3>
              </div>
              
              <p className="text-sm text-muted-foreground">
                Your conversations are private and secure. The AI provides supportive guidance 
                but is not a replacement for professional mental health care.
              </p>
            </Card>
          </div>
        </div>
      </main>
      
      <BottomNav />
    </div>
  );
}
