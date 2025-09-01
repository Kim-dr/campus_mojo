import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Wallet, CreditCard, Plus } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";

export function FinancialTracker() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const currentMonth = new Date().toISOString().slice(0, 7);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    amount: '',
    category: '',
    description: ''
  });
  const [budgetAmount, setBudgetAmount] = useState('');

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

  const addExpenseMutation = useMutation({
    mutationFn: async (expenseData: any) => {
      const response = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...expenseData,
          userId: user?.id,
          amount: Math.round(parseFloat(expenseData.amount) * 100) // Convert to cents
        })
      });
      if (!response.ok) throw new Error('Failed to add expense');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/expenses", user?.id, "categories", currentMonth] });
      setIsAddExpenseOpen(false);
      setExpenseForm({ amount: '', category: '', description: '' });
    }
  });

  const setBudgetMutation = useMutation({
    mutationFn: async (budgetData: any) => {
      const response = await fetch('/api/budget', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          monthlyLimit: Math.round(parseFloat(budgetData.amount) * 100), // Convert to cents
          month: currentMonth
        })
      });
      if (!response.ok) throw new Error('Failed to set budget');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/budget", user?.id, currentMonth] });
      setBudgetAmount('');
    }
  });

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (expenseForm.amount && expenseForm.category) {
      addExpenseMutation.mutate(expenseForm);
    }
  };

  const handleSetBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (budgetAmount) {
      setBudgetMutation.mutate({ amount: budgetAmount });
    }
  };

  // Create display categories from actual expense data
  const expenseCategories = expenses.map((exp, index) => ({
    name: exp.category,
    color: `hsl(${(index * 60) % 360} 70% 50%)`, // Generate different colors
    amount: exp.total
  }));

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground" data-testid="text-financial-title">
          Financial Wellness
        </h3>
        <div className="flex space-x-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" data-testid="button-set-budget">
                Set Budget
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Set Monthly Budget</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSetBudget} className="space-y-4">
                <div>
                  <Label htmlFor="budget-amount">Budget Amount (KES)</Label>
                  <Input
                    id="budget-amount"
                    type="number"
                    step="0.01"
                    placeholder="15000"
                    value={budgetAmount}
                    onChange={(e) => setBudgetAmount(e.target.value)}
                    data-testid="input-budget-amount"
                  />
                </div>
                <Button type="submit" disabled={setBudgetMutation.isPending} data-testid="button-save-budget">
                  {setBudgetMutation.isPending ? 'Saving...' : 'Set Budget'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={isAddExpenseOpen} onOpenChange={setIsAddExpenseOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" data-testid="button-add-expense">
                <Plus size={16} className="mr-1" />
                Add Expense
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Expense</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddExpense} className="space-y-4">
                <div>
                  <Label htmlFor="expense-amount">Amount (KES)</Label>
                  <Input
                    id="expense-amount"
                    type="number"
                    step="0.01"
                    placeholder="500"
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm(prev => ({ ...prev, amount: e.target.value }))}
                    data-testid="input-expense-amount"
                  />
                </div>
                <div>
                  <Label htmlFor="expense-category">Category</Label>
                  <Select value={expenseForm.category} onValueChange={(value) => setExpenseForm(prev => ({ ...prev, category: value }))}>
                    <SelectTrigger data-testid="select-expense-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Food & Dining">Food & Dining</SelectItem>
                      <SelectItem value="Transport">Transport</SelectItem>
                      <SelectItem value="Academic Materials">Academic Materials</SelectItem>
                      <SelectItem value="Entertainment">Entertainment</SelectItem>
                      <SelectItem value="Shopping">Shopping</SelectItem>
                      <SelectItem value="Healthcare">Healthcare</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="expense-description">Description (Optional)</Label>
                  <Input
                    id="expense-description"
                    placeholder="Lunch at cafeteria"
                    value={expenseForm.description}
                    onChange={(e) => setExpenseForm(prev => ({ ...prev, description: e.target.value }))}
                    data-testid="input-expense-description"
                  />
                </div>
                <Button type="submit" disabled={addExpenseMutation.isPending} data-testid="button-save-expense">
                  {addExpenseMutation.isPending ? 'Adding...' : 'Add Expense'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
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
        {expenseCategories.length > 0 ? (
          expenseCategories.map((category, index) => {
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
          })
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <p data-testid="text-no-expenses">No expenses recorded yet.</p>
            <p className="text-sm">Add your first expense to start tracking!</p>
          </div>
        )}
      </div>
    </Card>
  );
}
