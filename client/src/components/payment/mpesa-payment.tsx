import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Smartphone, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

interface MPesaPaymentProps {
  onSuccess?: () => void;
  onClose?: () => void;
}

export function MPesaPayment({ onSuccess, onClose }: MPesaPaymentProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [paymentReference, setPaymentReference] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success' | 'failed'>('idle');

  // Poll payment status when we have a reference
  const { data: statusData } = useQuery<{invoice?: {state: string}}>({
    queryKey: ["/api/payment/status", paymentReference],
    enabled: !!paymentReference && paymentStatus === 'processing',
    refetchInterval: 3000, // Check every 3 seconds
    refetchIntervalInBackground: true,
  });

  // Check if payment is complete
  if (statusData?.invoice?.state === 'COMPLETE' && paymentStatus !== 'success') {
    setPaymentStatus('success');
    onSuccess?.();
  } else if (statusData?.invoice?.state === 'FAILED' && paymentStatus !== 'failed') {
    setPaymentStatus('failed');
  }

  const initiatePaymentMutation = useMutation({
    mutationFn: async (phoneData: { phoneNumber: string }) => {
      const response = await fetch('/api/payment/mpesa-stk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          phoneNumber: phoneData.phoneNumber
        })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Payment initiation failed');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      setPaymentReference(data.reference);
      setPaymentStatus('processing');
    },
    onError: (error: Error) => {
      console.error('Payment error:', error);
      setPaymentStatus('failed');
    }
  });

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim()) return;
    
    // Validate phone number format (Kenyan)
    const cleanPhone = phoneNumber.replace(/\s/g, '');
    if (!/^(254|0)[17][0-9]{8}$/.test(cleanPhone)) {
      alert('Please enter a valid Kenyan phone number (e.g., 0712345678 or 254712345678)');
      return;
    }
    
    setPaymentStatus('processing');
    initiatePaymentMutation.mutate({ phoneNumber: cleanPhone });
  };

  const formatPhoneNumber = (value: string) => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, '');
    
    // Format as XXX XXX XXX
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 10)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setPhoneNumber(formatted);
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Smartphone className="text-green-600" size={24} />
          MPesa Payment
        </CardTitle>
        <CardDescription>
          Pay KES 250 to upgrade to Premium and access exclusive community features
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {paymentStatus === 'idle' && (
          <form onSubmit={handlePayment} className="space-y-4">
            <div>
              <Label htmlFor="phone">MPesa Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="0712 345 678"
                value={phoneNumber}
                onChange={handlePhoneChange}
                maxLength={13}
                data-testid="input-phone-number"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Enter your Safaricom number
              </p>
            </div>
            
            <div className="bg-muted p-3 rounded-lg">
              <div className="flex justify-between items-center text-sm">
                <span>Premium Upgrade</span>
                <span className="font-semibold">KES 250</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                One-time payment for lifetime premium access
              </p>
            </div>
            
            <Button 
              type="submit" 
              className="w-full"
              disabled={initiatePaymentMutation.isPending || !phoneNumber.trim()}
              data-testid="button-pay-mpesa"
            >
              {initiatePaymentMutation.isPending ? 'Initiating...' : 'Pay with MPesa'}
            </Button>
          </form>
        )}
        
        {paymentStatus === 'processing' && (
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-2 text-blue-600">
              <Clock className="animate-spin" size={24} />
              <span className="font-medium">Processing Payment</span>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-blue-800 mb-2">
                <strong>STK Push sent to {phoneNumber}</strong>
              </p>
              <p className="text-xs text-blue-600">
                Check your phone and enter your MPesa PIN to complete the payment
              </p>
            </div>
            <div className="text-xs text-muted-foreground">
              Checking payment status...
            </div>
          </div>
        )}
        
        {paymentStatus === 'success' && (
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-2 text-green-600">
              <CheckCircle size={24} />
              <span className="font-medium">Payment Successful!</span>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-green-800">
                Welcome to Campus Mojo Premium! You now have access to exclusive community features.
              </p>
            </div>
            <Button onClick={onClose} className="w-full" data-testid="button-close-payment">
              Continue
            </Button>
          </div>
        )}
        
        {paymentStatus === 'failed' && (
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-2 text-red-600">
              <AlertCircle size={24} />
              <span className="font-medium">Payment Failed</span>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <p className="text-sm text-red-800">
                The payment could not be processed. Please try again or contact support.
              </p>
            </div>
            <div className="space-y-2">
              <Button 
                onClick={() => {
                  setPaymentStatus('idle');
                  setPaymentReference(null);
                }} 
                className="w-full"
                data-testid="button-retry-payment"
              >
                Try Again
              </Button>
              <Button variant="outline" onClick={onClose} className="w-full">
                Cancel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface MPesaPaymentDialogProps {
  children: React.ReactNode;
  onSuccess?: () => void;
}

export function MPesaPaymentDialog({ children, onSuccess }: MPesaPaymentDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSuccess = () => {
    onSuccess?.();
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Upgrade to Premium</DialogTitle>
          <DialogDescription>
            Get access to exclusive community features for university students
          </DialogDescription>
        </DialogHeader>
        <MPesaPayment onSuccess={handleSuccess} onClose={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}