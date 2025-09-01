import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, GraduationCap, Plus, Lock } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";

export function CommunityGroups() {
  const { user } = useAuth();

  const { data: userGroups = [] } = useQuery<Array<{id: string; name: string; memberCount: number}>>({
    queryKey: ["/api/groups/user", user?.id],
    enabled: !!user?.id,
  });

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground" data-testid="text-community-title">
          Community Groups
        </h3>
        <Badge variant="secondary" data-testid="badge-premium">
          Premium
        </Badge>
      </div>
      
      <div className="space-y-3 mb-4">
        {userGroups.length === 0 ? (
          <div className="text-center py-6">
            <Users className="mx-auto mb-2 text-muted-foreground" size={24} />
            <p className="text-sm text-muted-foreground">No groups joined yet</p>
          </div>
        ) : (
          userGroups.map((group, index: number) => (
            <Link key={group.id} href={`/community/${group.id}`}>
              <div 
                className="flex items-center space-x-3 p-3 rounded-lg bg-muted hover:bg-muted/80 cursor-pointer transition-colors"
                data-testid={`group-item-${index}`}
              >
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                  <Users className="text-primary-foreground" size={16} />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground text-sm">{group.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {group.memberCount} active members • 3 new messages
                  </p>
                </div>
              </div>
            </Link>
          ))
        )}
        
        {userGroups.length > 0 && (
          <div 
            className="flex items-center space-x-3 p-3 rounded-lg bg-muted hover:bg-muted/80 cursor-pointer transition-colors"
            data-testid="group-study-buddies"
          >
            <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center">
              <GraduationCap className="text-accent-foreground" size={16} />
            </div>
            <div className="flex-1">
              <p className="font-medium text-foreground text-sm">Study Buddies</p>
              <p className="text-xs text-muted-foreground">8 active members • 1 new message</p>
            </div>
          </div>
        )}
      </div>
      
      <Button 
        className="w-full mb-3" 
        variant="secondary"
        data-testid="button-create-group"
      >
        <Plus size={16} className="mr-2" />
        Create New Group
      </Button>
      
      <div className="p-3 rounded-lg bg-muted/50 border border-border">
        <p className="text-xs text-muted-foreground text-center" data-testid="text-security-note">
          <Lock size={12} className="inline mr-1" />
          Secure, private groups for your campus community
        </p>
      </div>
    </Card>
  );
}
