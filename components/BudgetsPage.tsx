import React, { useState, useMemo } from 'react';
import { Budget, Expense, ExpenseCategory, BudgetPeriod } from '../types';
import { CATEGORIES } from '../constants';
import { Card } from './ui/Card';
import { Select } from './ui/Select';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { useCurrency } from '../hooks/useCurrency';
import { getPeriodRange } from '../utils/dateUtils';

interface BudgetsPageProps {
    budgets: Budget[];
    expenses: Expense[];
    upsertBudget: (budget: Omit<Budget, 'id'>) => void;
    deleteBudget: (id: string) => void;
}

const TrashIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>;

const BudgetProgress: React.FC<{budget: Budget, spent: number, onDelete: (id: string) => void}> = ({ budget, spent, onDelete }) => {
    const { formatCurrency } = useCurrency();
    const progress = Math.min((spent / budget.amount) * 100, 100);
    const isOverBudget = spent > budget.amount;
    const remaining = budget.amount - spent;

    return (
        <div className="bg-primary p-4 rounded-lg">
            <div className="flex justify-between items-start">
                <div>
                    <div className="flex justify-between items-center mb-1">
                        <span className="font-medium text-text-primary text-lg">{budget.category}</span>
                    </div>
                     <p className="text-text-secondary text-sm">{budget.period.charAt(0).toUpperCase() + budget.period.slice(1)} Budget</p>
                </div>
                 <button onClick={() => onDelete(budget.id)} className="p-2 text-text-secondary hover:text-danger transition-colors"><TrashIcon /></button>
            </div>
            <div className="w-full bg-secondary rounded-full h-2.5 mt-2">
                <div 
                    className={`h-2.5 rounded-full ${isOverBudget ? 'bg-danger' : 'bg-accent'}`} 
                    style={{ width: `${progress}%` }}
                ></div>
            </div>
            <div className="flex justify-between items-center mt-2 text-sm">
                 <span className={`font-semibold ${isOverBudget ? 'text-danger' : 'text-text-primary'}`}>
                    Spent: {formatCurrency(spent)} / {formatCurrency(budget.amount)}
                </span>
                <span className={`font-semibold ${remaining >= 0 ? 'text-success' : 'text-danger'}`}>
                    Remaining: {formatCurrency(remaining)}
                </span>
            </div>
        </div>
    );
};

const BudgetsPage: React.FC<BudgetsPageProps> = ({ budgets, expenses, upsertBudget, deleteBudget }) => {
    const [category, setCategory] = useState<ExpenseCategory>(CATEGORIES[0]);
    const [amount, setAmount] = useState('');
    const [period, setPeriod] = useState<BudgetPeriod>('monthly');
    const { currency } = useCurrency();

    const spendingForBudgets = useMemo(() => {
        const spendingMap: { [budgetId: string]: number } = {};
    
        budgets.forEach(budget => {
            const { start, end } = getPeriodRange(budget.period);
            
            const relevantExpenses = expenses.filter(expense => {
                if (expense.category !== budget.category) return false;
                const expenseDate = new Date(expense.date + 'T00:00:00');
                return expenseDate >= start && expenseDate <= end;
            });
    
            const totalSpent = relevantExpenses.reduce((sum, exp) => sum + exp.amount, 0);
            spendingMap[budget.id] = totalSpent;
        });
    
        return spendingMap;
    }, [expenses, budgets]);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!category || !amount || parseFloat(amount) <= 0) return;
        
        upsertBudget({ category, amount: parseFloat(amount), period });
        setAmount('');
    };
    
    const availableCategories = useMemo(() => {
        const budgetedCategories = new Set(budgets.map(b => b.category));
        return CATEGORIES.filter(c => !budgetedCategories.has(c));
    }, [budgets]);
    
    React.useEffect(() => {
        if (availableCategories.length > 0) {
            setCategory(availableCategories[0]);
        }
    }, [availableCategories]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
                <Card>
                    <h2 className="text-2xl font-bold mb-4 text-accent">Set Budget</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Select id="budget-category" label="Category" value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)} disabled={availableCategories.length === 0}>
                            {availableCategories.length > 0 ? (
                                availableCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)
                            ) : (
                                <option>All categories have budgets</option>
                            )}
                        </Select>
                        <Select id="budget-period" label="Period" value={period} onChange={e => setPeriod(e.target.value as BudgetPeriod)}>
                            <option value="monthly">Monthly</option>
                            <option value="weekly">Weekly</option>
                            <option value="bi-weekly">Bi-weekly</option>
                        </Select>
                        <Input id="budget-amount" label="Amount" type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder={`0.00 in ${currency}`} required step="0.01" min="0.01" />
                        <Button type="submit" className="w-full" disabled={availableCategories.length === 0}>Set Budget</Button>
                    </form>
                </Card>
            </div>
            <div className="lg:col-span-2">
                <Card>
                    <h2 className="text-2xl font-bold mb-4 text-accent">Current Budgets</h2>
                    {budgets.length === 0 ? (
                        <p className="text-text-secondary text-center py-8">No budgets set. Add one to start tracking!</p>
                    ) : (
                        <div className="space-y-4">
                            {budgets.map(budget => (
                                <BudgetProgress 
                                    key={budget.id} 
                                    budget={budget} 
                                    spent={spendingForBudgets[budget.id] || 0}
                                    onDelete={deleteBudget}
                                />
                            ))}
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
};

export default BudgetsPage;