import { Bell, Heart } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export function Header() {
  const { user, signOut } = useAuth();

  if (!user) return null;

  const initials = user.fullName
    ? user.fullName.split(' ').map(n => n[0]).join('').toUpperCase()
    : user.email[0].toUpperCase();

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <Heart className="text-primary-foreground" size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Campus Mojo</h1>
              <p className="text-xs text-muted-foreground">Health & Wellbeing</p>
            </div>
          </Link>
          
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="sm" 
              className="relative p-2 text-muted-foreground hover:text-foreground"
              data-testid="button-notifications"
            >
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full"></span>
            </Button>
            
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-primary-foreground text-sm font-medium" data-testid="text-user-initials">
                  {initials}
                </span>
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium" data-testid="text-user-name">
                  {user.fullName || 'User'}
                </p>
                <p className="text-xs text-muted-foreground" data-testid="text-user-university">
                  {user.university || 'University'}
                </p>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={signOut}
                data-testid="button-sign-out"
                className="text-xs"
              >
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
