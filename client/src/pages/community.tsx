import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/auth-context";
import { Header } from "@/components/layout/header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Plus, Crown, MessageCircle, UserPlus, Smartphone } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { MPesaPaymentDialog } from "@/components/payment/mpesa-payment";

export default function Community() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!loading && !user) {
      setLocation("/auth");
    }
  }, [user, loading, setLocation]);

  const { data: userGroups = [] } = useQuery<Array<{id: string; name: string; memberCount: number}>>({
    queryKey: ["/api/groups/user", user?.id],
    enabled: !!user?.id,
  });

  const { data: availableGroups = [] } = useQuery<Array<{id: string; name: string; description: string; memberCount?: number}>>({
    queryKey: ["/api/groups", user?.university],
    enabled: !!user?.university && user?.isPremium,
  });

  const joinGroupMutation = useMutation({
    mutationFn: async (groupId: string) => {
      const response = await fetch(`/api/groups/${groupId}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.id })
      });
      if (!response.ok) throw new Error('Failed to join group');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups/user", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/groups", user?.university] });
    }
  });

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading community...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20 lg:pb-0">
      <Header />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-community-title">
                Community Groups
              </h1>
              <p className="text-muted-foreground" data-testid="text-community-subtitle">
                Connect with fellow students and build supportive relationships
              </p>
            </div>
            <Badge variant="secondary" className="hidden sm:flex">
              <Crown size={12} className="mr-1" />
              Premium Feature
            </Badge>
          </div>
        </div>

        {!user.isPremium ? (
          <Card className="p-8 text-center mb-6">
            <Crown className="mx-auto mb-4 text-secondary" size={48} />
            <h2 className="text-2xl font-bold text-foreground mb-2">Unlock Community Access</h2>
            <p className="text-muted-foreground mb-6">
              Connect with fellow students from {user.university} in private study groups and wellness circles. Share experiences, support each other, and build lasting friendships.
            </p>
            <MPesaPaymentDialog 
              onSuccess={() => {
                // Refresh user data to show premium status
                queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id] });
                window.location.reload();
              }}
            >
              <Button className="bg-secondary text-secondary-foreground hover:bg-secondary/90" data-testid="button-upgrade-premium">
                <Smartphone size={16} className="mr-2" />
                Pay KES 250 with MPesa
              </Button>
            </MPesaPaymentDialog>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* My Groups */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-foreground">My Groups</h2>
                <Button size="sm" data-testid="button-create-group">
                  <Plus size={16} className="mr-1" />
                  Create
                </Button>
              </div>
              
              <div className="space-y-3">
                {userGroups.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="mx-auto mb-2 text-muted-foreground" size={32} />
                    <p className="text-muted-foreground">No groups joined yet</p>
                  </div>
                ) : (
                  userGroups.map((group, index: number) => (
                    <div 
                      key={group.id} 
                      className="p-4 rounded-lg border border-border hover:border-primary/50 cursor-pointer transition-colors"
                      data-testid={`group-card-${index}`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                          <Users className="text-primary-foreground" size={20} />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium text-foreground">{group.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {group.memberCount} members
                          </p>
                        </div>
                        <MessageCircle className="text-muted-foreground" size={16} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>

            {/* Discover Groups */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">Discover Groups</h2>
              
              <div className="space-y-3">
                {availableGroups.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="mx-auto mb-2 text-muted-foreground" size={32} />
                    <p className="text-muted-foreground">No groups available yet</p>
                  </div>
                ) : (
                  availableGroups.slice(0, 5).map((group, index: number) => (
                    <div 
                      key={group.id} 
                      className="p-4 rounded-lg border border-border hover:border-primary/50 cursor-pointer transition-colors"
                      data-testid={`discover-group-${index}`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-foreground">{group.name}</h3>
                          <p className="text-sm text-muted-foreground">{group.description}</p>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => joinGroupMutation.mutate(group.id)}
                          disabled={joinGroupMutation.isPending}
                          data-testid={`button-join-${index}`}
                        >
                          {joinGroupMutation.isPending ? 'Joining...' : 'Join'}
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        )}
        
        <Card className="p-6 mt-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Community Guidelines</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <Users className="text-primary" size={20} />
              </div>
              <h3 className="font-medium text-foreground mb-1">Be Respectful</h3>
              <p className="text-sm text-muted-foreground">Treat all members with kindness and respect</p>
            </div>
            
            <div className="text-center p-4">
              <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <MessageCircle className="text-secondary" size={20} />
              </div>
              <h3 className="font-medium text-foreground mb-1">Stay Supportive</h3>
              <p className="text-sm text-muted-foreground">Offer encouragement and constructive feedback</p>
            </div>
            
            <div className="text-center p-4">
              <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <Crown className="text-accent" size={20} />
              </div>
              <h3 className="font-medium text-foreground mb-1">Privacy First</h3>
              <p className="text-sm text-muted-foreground">Respect privacy and maintain confidentiality</p>
            </div>
          </div>
        </Card>
      </main>
      
      <BottomNav />
    </div>
  );
}
