import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Bot, Send } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { AiConversation } from "@shared/schema";

export function MoodChat() {
  const [message, setMessage] = useState("");
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: conversations = [], isLoading } = useQuery<AiConversation[]>({
    queryKey: ["/api/ai", user?.id, "conversations"],
    enabled: !!user?.id,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (messageText: string) => {
      const response = await apiRequest("POST", "/api/ai/conversation", {
        userId: user?.id,
        message: messageText,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai", user?.id, "conversations"] });
      setMessage("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !user?.id) return;
    sendMessageMutation.mutate(message.trim());
  };

  return (
    <Card className="p-6">
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center">
          <Bot className="text-accent-foreground" size={20} />
        </div>
        <div>
          <h3 className="font-semibold text-foreground" data-testid="text-ai-title">
            Mojo AI Assistant
          </h3>
          <p className="text-sm text-muted-foreground" data-testid="text-ai-subtitle">
            Your wellbeing companion
          </p>
        </div>
      </div>
      
      <div className="space-y-4 mb-4 max-h-64 overflow-y-auto" data-testid="chat-messages">
        {isLoading ? (
          <div className="text-center text-muted-foreground">Loading conversations...</div>
        ) : conversations.length === 0 ? (
          <div className="flex justify-start">
            <div className="bg-muted px-4 py-2 rounded-[18px_18px_18px_4px] max-w-xs">
              <p className="text-sm text-foreground">
                Hi there! I'm here to support your wellbeing journey. How are you feeling today?
              </p>
            </div>
          </div>
        ) : (
          conversations.map((conversation, index: number) => (
            <div key={conversation.id} className="space-y-2">
              <div className="flex justify-end">
                <div className="bg-primary text-primary-foreground px-4 py-2 rounded-[18px_18px_4px_18px] max-w-xs" data-testid={`message-user-${index}`}>
                  <p className="text-sm">{conversation.message}</p>
                </div>
              </div>
              <div className="flex justify-start">
                <div className="bg-muted px-4 py-2 rounded-[18px_18px_18px_4px] max-w-xs" data-testid={`message-ai-${index}`}>
                  <p className="text-sm text-foreground">{conversation.response}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      
      <form onSubmit={handleSendMessage} className="flex space-x-2">
        <Input
          type="text"
          placeholder="Type your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="flex-1"
          data-testid="input-chat-message"
        />
        <Button 
          type="submit" 
          size="sm" 
          disabled={!message.trim() || sendMessageMutation.isPending}
          data-testid="button-send-message"
        >
          <Send size={16} />
        </Button>
      </form>
    </Card>
  );
}
