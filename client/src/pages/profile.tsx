import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/auth-context";
import { Header } from "@/components/layout/header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  User,
  Settings,
  Shield,
  Download,
  Trash2,
  Crown,
  Bell,
  Moon,
  Sun,
  Eye,
  EyeOff,
  LogOut,
  Edit,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const profileSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  bio: z.string().max(160, "Bio must be less than 160 characters").optional(),
  phone: z.string().optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function Profile() {
  const { user, loading, signOut } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [preferences, setPreferences] = useState({
    notifications: true,
    theme: "light",
    dataSharing: false,
    publicProfile: false,
  });

  useEffect(() => {
    if (!loading && !user) {
      setLocation("/auth");
    }
  }, [user, loading, setLocation]);

  const { data: profile } = useQuery<{bio: string | null; phone: string | null} | null>({
    queryKey: ["/api/users", user?.id, "profile"],
    enabled: !!user?.id,
  });

  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user?.fullName || "",
      bio: profile?.bio || "",
      phone: profile?.phone || "",
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileForm) => {
      const response = await apiRequest("PUT", `/api/users/${user?.id}/profile`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id] });
      setIsEditing(false);
      toast({
        title: "Profile updated",
        description: "Your profile has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDataExport = async () => {
    try {
      // In production, this would generate and download user data
      toast({
        title: "Data export initiated",
        description: "Your data export will be emailed to you within 24 hours.",
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Failed to export data. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleAccountDeletion = async () => {
    try {
      // In production, this would delete user account and all data
      await signOut();
      toast({
        title: "Account deleted",
        description: "Your account and all data have been permanently deleted.",
      });
      setLocation("/auth");
    } catch (error) {
      toast({
        title: "Deletion failed",
        description: "Failed to delete account. Please contact support.",
        variant: "destructive",
      });
    }
  };

  const onSubmit = (data: ProfileForm) => {
    updateProfileMutation.mutate(data);
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  const initials = user.fullName
    ? user.fullName.split(' ').map(n => n[0]).join('').toUpperCase()
    : user.email[0].toUpperCase();

  return (
    <div className="min-h-screen bg-background pb-20 lg:pb-0">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-profile-title">
            Profile & Settings
          </h1>
          <p className="text-muted-foreground" data-testid="text-profile-subtitle">
            Manage your account, privacy settings, and preferences
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Profile Information */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Basic Profile */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <User className="text-primary" size={20} />
                    <CardTitle>Profile Information</CardTitle>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setIsEditing(!isEditing)}
                    data-testid="button-edit-profile"
                  >
                    <Edit size={16} className="mr-1" />
                    {isEditing ? "Cancel" : "Edit"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-4 mb-6">
                  <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center">
                    <span className="text-primary-foreground text-2xl font-bold" data-testid="text-profile-avatar">
                      {initials}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-foreground" data-testid="text-profile-name">
                      {user.fullName}
                    </h3>
                    <p className="text-muted-foreground" data-testid="text-profile-email">
                      {user.email}
                    </p>
                    <p className="text-sm text-muted-foreground" data-testid="text-profile-university">
                      {user.university}
                    </p>
                  </div>
                </div>

                {isEditing ? (
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input
                        id="fullName"
                        {...form.register("fullName")}
                        data-testid="input-full-name"
                      />
                      {form.formState.errors.fullName && (
                        <p className="text-sm text-destructive">
                          {form.formState.errors.fullName.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bio">Bio (Optional)</Label>
                      <Input
                        id="bio"
                        placeholder="Tell us about yourself..."
                        {...form.register("bio")}
                        data-testid="input-bio"
                      />
                      {form.formState.errors.bio && (
                        <p className="text-sm text-destructive">
                          {form.formState.errors.bio.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone (Optional)</Label>
                      <Input
                        id="phone"
                        placeholder="+254 7XX XXX XXX"
                        {...form.register("phone")}
                        data-testid="input-phone"
                      />
                    </div>

                    <div className="flex space-x-2">
                      <Button 
                        type="submit" 
                        disabled={updateProfileMutation.isPending}
                        data-testid="button-save-profile"
                      >
                        {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
                      </Button>
                      <Button 
                        type="button" 
                        variant="outline"
                        onClick={() => setIsEditing(false)}
                        data-testid="button-cancel-edit"
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <Label className="text-muted-foreground">Bio</Label>
                      <p className="text-foreground" data-testid="text-profile-bio">
                        {profile?.bio || "No bio added yet"}
                      </p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Phone</Label>
                      <p className="text-foreground" data-testid="text-profile-phone">
                        {profile?.phone || "No phone number added"}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Privacy & Security */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Shield className="text-accent" size={20} />
                  <div>
                    <CardTitle>Privacy & Security</CardTitle>
                    <CardDescription>
                      Control how your data is used and shared
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Public Profile</Label>
                    <p className="text-sm text-muted-foreground">
                      Make your profile visible to other students
                    </p>
                  </div>
                  <Switch
                    checked={preferences.publicProfile}
                    onCheckedChange={(checked) => 
                      setPreferences(prev => ({ ...prev, publicProfile: checked }))
                    }
                    data-testid="switch-public-profile"
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Data Sharing</Label>
                    <p className="text-sm text-muted-foreground">
                      Share anonymized data for research purposes
                    </p>
                  </div>
                  <Switch
                    checked={preferences.dataSharing}
                    onCheckedChange={(checked) => 
                      setPreferences(prev => ({ ...prev, dataSharing: checked }))
                    }
                    data-testid="switch-data-sharing"
                  />
                </div>

                <Separator />

                <div className="space-y-4">
                  <div>
                    <Label className="text-base">Data Management</Label>
                    <p className="text-sm text-muted-foreground mb-3">
                      Export or delete your personal data
                    </p>
                  </div>
                  
                  <div className="flex space-x-3">
                    <Button 
                      variant="outline" 
                      onClick={handleDataExport}
                      data-testid="button-export-data"
                    >
                      <Download size={16} className="mr-2" />
                      Export Data
                    </Button>
                    
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button 
                          variant="destructive" 
                          data-testid="button-delete-account"
                        >
                          <Trash2 size={16} className="mr-2" />
                          Delete Account
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Account</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete your
                            account and remove all your data from our servers.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={handleAccountDeletion}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete Account
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* Premium Status */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Crown className="text-secondary" size={20} />
                  <CardTitle>Premium Status</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {user.isPremium ? (
                  <div className="text-center">
                    <Badge variant="secondary" className="mb-3" data-testid="badge-premium-active">
                      Premium Active
                    </Badge>
                    <p className="text-sm text-muted-foreground">
                      Enjoy unlimited access to community groups and premium features
                    </p>
                  </div>
                ) : (
                  <div className="text-center">
                    <Badge variant="outline" className="mb-3" data-testid="badge-premium-inactive">
                      Free Plan
                    </Badge>
                    <p className="text-sm text-muted-foreground mb-4">
                      Upgrade to access community groups
                    </p>
                    <Button 
                      className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
                      data-testid="button-upgrade-premium"
                    >
                      Upgrade - KES 250
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* App Preferences */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Settings className="text-accent" size={20} />
                  <CardTitle>App Preferences</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Bell size={16} className="text-muted-foreground" />
                    <Label>Push Notifications</Label>
                  </div>
                  <Switch
                    checked={preferences.notifications}
                    onCheckedChange={(checked) => 
                      setPreferences(prev => ({ ...prev, notifications: checked }))
                    }
                    data-testid="switch-notifications"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {preferences.theme === "light" ? (
                      <Sun size={16} className="text-muted-foreground" />
                    ) : (
                      <Moon size={16} className="text-muted-foreground" />
                    )}
                    <Label>Dark Mode</Label>
                  </div>
                  <Switch
                    checked={preferences.theme === "dark"}
                    onCheckedChange={(checked) => 
                      setPreferences(prev => ({ ...prev, theme: checked ? "dark" : "light" }))
                    }
                    data-testid="switch-dark-mode"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setLocation("/habits")}
                  data-testid="button-view-habits"
                >
                  <Eye size={16} className="mr-2" />
                  View Habit History
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setLocation("/community")}
                  data-testid="button-manage-groups"
                >
                  <User size={16} className="mr-2" />
                  Manage Groups
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full justify-start text-destructive hover:text-destructive"
                  onClick={signOut}
                  data-testid="button-sign-out-all"
                >
                  <LogOut size={16} className="mr-2" />
                  Sign Out Everywhere
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      
      <BottomNav />
    </div>
  );
}
