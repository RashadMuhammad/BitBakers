import React, { useMemo } from 'react';
import { Expense, Income, Budget, Loan } from '../types';
import { Card } from './ui/Card';
import CategoryChart from './CategoryChart';
import SpendingTrendChart from './SpendingTrendChart';
import { useCurrency } from '../hooks/useCurrency';
import { getPeriodRange } from '../utils/dateUtils';

interface DashboardProps {
  expenses: Expense[];
  incomes: Income[];
  budgets: Budget[];
  loans: Loan[];
}

const BudgetProgress: React.FC<{budget: Budget, spent: number}> = ({ budget, spent }) => {
    const { formatCurrency } = useCurrency();
    const progress = Math.min((spent / budget.amount) * 100, 100);
    const isOverBudget = spent > budget.amount;

    return (
        <div>
            <div className="flex justify-between items-center mb-1 text-sm">
                <span className="font-medium text-text-primary">{budget.category} ({budget.period.charAt(0).toUpperCase() + budget.period.slice(1)})</span>
                <span className={`font-semibold ${isOverBudget ? 'text-danger' : 'text-text-secondary'}`}>
                    {formatCurrency(spent)} / {formatCurrency(budget.amount)}
                </span>
            </div>
            <div className="w-full bg-primary rounded-full h-2.5">
                <div 
                    className={`h-2.5 rounded-full ${isOverBudget ? 'bg-danger' : 'bg-accent'}`} 
                    style={{ width: `${progress}%` }}
                ></div>
            </div>
        </div>
    );
};


const Dashboard: React.FC<DashboardProps> = ({ expenses, incomes, budgets, loans }) => {
    const { formatCurrency } = useCurrency();

    const { monthlyExpenses, monthlyIncome, netMonthly } = useMemo(() => {
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();
        
        const filterByCurrentMonth = (item: { date: string }) => {
            const itemDate = new Date(item.date + 'T00:00:00');
            return itemDate.getMonth() === currentMonth && itemDate.getFullYear() === currentYear;
        };

        const mExpenses = expenses.filter(filterByCurrentMonth).reduce((sum, exp) => sum + exp.amount, 0);
        const mIncome = incomes.filter(filterByCurrentMonth).reduce((sum, inc) => sum + inc.amount, 0);
        
        return {
            monthlyExpenses: mExpenses,
            monthlyIncome: mIncome,
            netMonthly: mIncome - mExpenses,
        };
    }, [expenses, incomes]);

    const { totalLent, totalBorrowed } = useMemo(() => {
        const lent = loans
            .filter(l => l.type === 'lent' && l.status === 'outstanding')
            .reduce((sum, l) => sum + l.amount, 0);
        const borrowed = loans
            .filter(l => l.type === 'borrowed' && l.status === 'outstanding')
            .reduce((sum, l) => sum + l.amount, 0);
        return { totalLent: lent, totalBorrowed: borrowed };
    }, [loans]);
    
    const spendingForBudgets = useMemo(() => {
        const spendingMap: { [categoryId: string]: number } = {};
    
        budgets.forEach(budget => {
            const { start, end } = getPeriodRange(budget.period);
            
            const relevantExpenses = expenses.filter(expense => {
                if (expense.category !== budget.category) return false;
                const expenseDate = new Date(expense.date + 'T00:00:00');
                return expenseDate >= start && expenseDate <= end;
            });
    
            const totalSpent = relevantExpenses.reduce((sum, exp) => sum + exp.amount, 0);
            spendingMap[budget.category] = totalSpent;
        });
    
        return spendingMap;
    }, [expenses, budgets]);


  return (
    <div className="space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            <Card className="text-center">
                <h3 className="text-text-secondary text-lg">Monthly Income</h3>
                <p className="text-3xl font-bold text-success">+{formatCurrency(monthlyIncome)}</p>
            </Card>
            <Card className="text-center">
                <h3 className="text-text-secondary text-lg">Monthly Expenses</h3>
                <p className="text-3xl font-bold text-danger">-{formatCurrency(monthlyExpenses)}</p>
            </Card>
            <Card className="text-center">
                <h3 className="text-text-secondary text-lg">Net Savings</h3>
                <p className={`text-3xl font-bold ${netMonthly >= 0 ? 'text-success' : 'text-danger'}`}>
                  {formatCurrency(netMonthly)}
                </p>
            </Card>
            <Card className="text-center">
                <h3 className="text-text-secondary text-lg">Money Lent</h3>
                <p className="text-3xl font-bold text-accent">{formatCurrency(totalLent)}</p>
            </Card>
             <Card className="text-center">
                <h3 className="text-text-secondary text-lg">Money Borrowed</h3>
                <p className="text-3xl font-bold text-orange-400">{formatCurrency(totalBorrowed)}</p>
            </Card>
        </div>
        
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-8">
            <div className="xl:col-span-2 space-y-8">
                <Card>
                    <h3 className="text-xl font-bold mb-4 text-accent">Spending by Category</h3>
                    <div className="h-64">
                       <CategoryChart expenses={expenses} />
                    </div>
                </Card>
                <Card>
                     <h3 className="text-xl font-bold mb-4 text-accent">Budget Overview</h3>
                     {budgets.length > 0 ? (
                        <div className="space-y-4">
                            {budgets.map(budget => (
                                <BudgetProgress key={budget.id} budget={budget} spent={spendingForBudgets[budget.category] || 0} />
                            ))}
                        </div>
                     ) : (
                        <p className="text-text-secondary text-center py-8">No budgets set yet.</p>
                     )}
                </Card>
            </div>
            <div className="xl:col-span-3">
                 <Card>
                    <h3 className="text-xl font-bold mb-4 text-accent">Income vs Expense Trend</h3>
                    <div className="h-[36rem] xl:h-[33.5rem]">
                       <SpendingTrendChart expenses={expenses} incomes={incomes} />
                    </div>
                 </Card>
            </div>
        </div>
    </div>
  );
};

export default Dashboard;