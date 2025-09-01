import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wallet, CreditCard, Plus } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useQuery } from "@tanstack/react-query";

export function FinancialTracker() {
  const { user } = useAuth();
  const currentMonth = new Date().toISOString().slice(0, 7);

  const { data: budget } = useQuery<{monthlyLimit: number} | null>({
    queryKey: ["/api/budget", user?.id, currentMonth],
    enabled: !!user?.id,
  });

  const { data: expenses = [] } = useQuery<{category: string; total: number}[]>({
    queryKey: ["/api/expenses", user?.id, "categories", currentMonth],
    enabled: !!user?.id,
  });

  const totalSpent = expenses.reduce((sum: number, exp) => sum + exp.total, 0);
  const monthlyBudget = budget?.monthlyLimit || 1500000; // Default 15,000 KES in cents

  const formatCurrency = (amount: number) => {
    return `KES ${(amount / 100).toLocaleString()}`;
  };

  const expenseCategories = [
    { name: "Food & Dining", color: "hsl(22 90% 52%)", amount: 420000 },
    { name: "Transport", color: "hsl(217 91% 60%)", amount: 210000 },
    { name: "Academic Materials", color: "hsl(160 84% 39%)", amount: 185000 },
  ];

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground" data-testid="text-financial-title">
          Financial Wellness
        </h3>
        <Button variant="ghost" size="sm" data-testid="button-add-expense">
          <Plus size={16} className="mr-1" />
          Add Expense
        </Button>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div className="p-4 rounded-lg bg-muted">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Monthly Budget</p>
              <p className="text-2xl font-bold text-foreground" data-testid="text-budget-total">
                {formatCurrency(monthlyBudget)}
              </p>
            </div>
            <Wallet className="text-primary" size={24} />
          </div>
        </div>
        
        <div className="p-4 rounded-lg bg-muted">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Spent This Month</p>
              <p className="text-2xl font-bold text-foreground" data-testid="text-budget-spent">
                {formatCurrency(totalSpent)}
              </p>
            </div>
            <CreditCard className="text-secondary" size={24} />
          </div>
        </div>
      </div>
      
      <div className="space-y-3">
        {expenseCategories.map((category, index) => {
          const percentage = (category.amount / monthlyBudget) * 100;
          return (
            <div key={category.name}>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{category.name}</span>
                <span className="font-medium text-foreground" data-testid={`text-expense-${index}`}>
                  {formatCurrency(category.amount)}
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2 mt-1">
                <div 
                  className="h-2 rounded-full transition-all duration-300" 
                  style={{ 
                    backgroundColor: category.color,
                    width: `${Math.min(percentage, 100)}%` 
                  }}
                  data-testid={`progress-expense-${index}`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
