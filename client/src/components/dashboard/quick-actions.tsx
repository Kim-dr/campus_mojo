import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, MapPin } from "lucide-react";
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

export function QuickActions() {
  const handleEmergencySupport = () => {
    // In production, this would open a crisis support modal
    window.open('tel:+254700000000', '_self');
  };

  const handleCampusResources = () => {
    // In production, this would navigate to campus resources page
    window.open('/resources', '_blank');
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4" data-testid="text-support-title">
        Need Support?
      </h3>
      
      <div className="space-y-3">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button 
              variant="outline" 
              className="w-full p-3 h-auto justify-start bg-destructive/10 border-destructive/20 hover:bg-destructive/20 text-destructive hover:text-destructive"
              data-testid="button-emergency-support"
            >
              <div className="flex items-center space-x-3">
                <Phone size={20} />
                <div className="text-left">
                  <p className="font-medium">Crisis Support</p>
                  <p className="text-xs opacity-80">24/7 helpline available</p>
                </div>
              </div>
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Crisis Support Resources</AlertDialogTitle>
              <AlertDialogDescription>
                If you're experiencing a mental health crisis, please reach out for immediate help:
                <br /><br />
                <strong>Kenya Mental Health Helpline:</strong> 0800 720 720
                <br />
                <strong>Befrienders Kenya:</strong> +254 722 178 177
                <br /><br />
                Remember: You are not alone, and help is available.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Close</AlertDialogCancel>
              <AlertDialogAction onClick={handleEmergencySupport}>
                Call Now
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        
        <Button 
          variant="outline" 
          className="w-full p-3 h-auto justify-start bg-accent/10 border-accent/20 hover:bg-accent/20 text-accent hover:text-accent"
          onClick={handleCampusResources}
          data-testid="button-campus-resources"
        >
          <div className="flex items-center space-x-3">
            <MapPin size={20} />
            <div className="text-left">
              <p className="font-medium">Campus Resources</p>
              <p className="text-xs opacity-80">Counseling & health services</p>
            </div>
          </div>
        </Button>
      </div>
    </Card>
  );
}
