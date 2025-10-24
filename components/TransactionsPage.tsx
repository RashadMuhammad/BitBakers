import React, { useState, useMemo, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Expense, Income } from '../types';
import ExpenseForm from './ExpenseForm';
import ExpenseList from './ExpenseList';
import AIInsights from './AIInsights';
import { Card } from './ui/Card';
import { useCurrency } from '../hooks/useCurrency';

const IncomeForm: React.FC<{
    addIncome: (income: Omit<Income, 'id'>) => void,
    editingIncome: Income | null,
    updateIncome: (income: Income) => void,
    clearEditing: () => void
}> = ({ addIncome, editingIncome, updateIncome, clearEditing }) => {
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const { currency } = useCurrency();

    React.useEffect(() => {
        if (editingIncome) {
            setDescription(editingIncome.description);
            setAmount(String(editingIncome.amount));
            setDate(editingIncome.date);
        } else {
            resetForm();
        }
    }, [editingIncome]);
    
    const resetForm = () => {
        setDescription('');
        setAmount('');
        setDate(new Date().toISOString().split('T')[0]);
        clearEditing();
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!description || !amount) return;

        const incomeData = { description, amount: parseFloat(amount), date };
        if (editingIncome) {
            updateIncome({ ...incomeData, id: editingIncome.id });
        } else {
            addIncome(incomeData);
        }
        resetForm();
    };

    return (
        <Card>
            <h2 className="text-2xl font-bold mb-4 text-accent">{editingIncome ? 'Edit Income' : 'Add Income'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input id="income-desc" label="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g., Monthly Salary" required />
                <Input id="income-amount" label="Amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={`0.00 in ${currency}`} required step="0.01" />
                <Input id="income-date" label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
                <div className="flex gap-4 pt-2">
                    <Button type="submit" className="w-full">{editingIncome ? 'Update' : 'Add'}</Button>
                    {editingIncome && <Button type="button" variant="secondary" onClick={resetForm} className="w-full">Cancel</Button>}
                </div>
            </form>
        </Card>
    );
};

import { Input } from './ui/Input';
import { Button } from './ui/Button';

const EditIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>;
const TrashIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>;

const IncomeItem: React.FC<{income: Income, onEdit: (i: Income) => void, onDelete: (id: string) => void}> = ({ income, onEdit, onDelete }) => {
  const { formatCurrency } = useCurrency();
  const formattedDate = new Date(income.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const isOpeningBalance = income.id === 'opening-income';
  return (
    <div className="bg-primary p-4 rounded-lg flex items-center justify-between transition-all hover:bg-opacity-80">
      <div className="flex items-center gap-4">
        <div>
          <p className="font-semibold text-text-primary">{income.description}</p>
          <p className="text-sm text-text-secondary">{formattedDate}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <p className="font-bold text-lg text-success">+{formatCurrency(income.amount)}</p>
        <div className="flex gap-2">
           <button 
             onClick={() => onEdit(income)} 
             className="p-2 text-text-secondary hover:text-accent transition-colors disabled:text-gray-600 disabled:cursor-not-allowed"
             disabled={isOpeningBalance}
             title={isOpeningBalance ? "Opening balance cannot be edited." : "Edit income"}
            >
              <EditIcon />
            </button>
           <button 
             onClick={() => onDelete(income.id)} 
             className="p-2 text-text-secondary hover:text-danger transition-colors disabled:text-gray-600 disabled:cursor-not-allowed"
             disabled={isOpeningBalance}
             title={isOpeningBalance ? "Opening balance cannot be deleted." : "Delete income"}
            >
              <TrashIcon />
            </button>
        </div>
      </div>
    </div>
  );
};

const IncomeList: React.FC<{incomes: Income[], onEdit: (i: Income) => void, onDelete: (id: string) => void}> = ({ incomes, onEdit, onDelete }) => (
    <Card>
        <h2 className="text-2xl font-bold mb-4 text-accent">Recent Income</h2>
        {incomes.length === 0 ? (
            <p className="text-text-secondary text-center py-8">No income yet. Add one to get started!</p>
        ) : (
            <div className="space-y-3">
                {incomes.map(income => (
                    <IncomeItem key={income.id} income={income} onEdit={onEdit} onDelete={onDelete} />
                ))}
            </div>
        )}
    </Card>
);

interface TransactionsPageProps {
    expenses: Expense[];
    addExpense: (expense: Omit<Expense, 'id'>) => void;
    updateExpense: (expense: Expense) => void;
    deleteExpense: (id: string) => void;
    incomes: Income[];
    addIncome: (income: Omit<Income, 'id'>) => void;
    updateIncome: (income: Income) => void;
    deleteIncome: (id: string) => void;
}

const TransactionsPage: React.FC<TransactionsPageProps> = (props) => {
    const [activeTab, setActiveTab] = useState<'expenses' | 'income'>('expenses');
    
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const [editingIncome, setEditingIncome] = useState<Income | null>(null);

    const handleEditExpense = useCallback((expense: Expense) => {
        if (expense.id === 'opening-expense') return;
        setEditingIncome(null);
        setEditingExpense(expense);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    const handleEditIncome = useCallback((income: Income) => {
        if (income.id === 'opening-income') return;
        setEditingExpense(null);
        setEditingIncome(income);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    const sortedExpenses = useMemo(() => {
        return [...props.expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [props.expenses]);
    
    const sortedIncomes = useMemo(() => {
        return [...props.incomes].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [props.incomes]);
    
    const handlePreFillForm = (expenseData: Partial<Omit<Expense, 'id'>>) => {
        const newExpense: Expense = {
            id: `temp-${uuidv4()}`,
            description: expenseData.description || '',
            amount: expenseData.amount || 0,
            category: expenseData.category || 'Other',
            date: expenseData.date || new Date().toISOString().split('T')[0],
        };
        setActiveTab('expenses');
        setEditingExpense(newExpense);
    };

    const clearAllEditing = () => {
        setEditingExpense(null);
        setEditingIncome(null);
    };
    
    const TabButton: React.FC<{tabName: 'expenses' | 'income', children: React.ReactNode}> = ({tabName, children}) => (
        <button 
            onClick={() => { setActiveTab(tabName); clearAllEditing(); }}
            className={`px-4 py-2 text-lg font-semibold rounded-t-lg transition-colors ${activeTab === tabName ? 'bg-secondary text-accent' : 'bg-transparent text-text-secondary hover:text-text-primary'}`}
        >
            {children}
        </button>
    );

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
                <div className="flex border-b border-secondary mb-8">
                    <TabButton tabName="expenses">Expenses</TabButton>
                    <TabButton tabName="income">Income</TabButton>
                </div>
                
                {activeTab === 'expenses' ? (
                    <ExpenseList expenses={sortedExpenses} onEdit={handleEditExpense} onDelete={props.deleteExpense} />
                ) : (
                    <IncomeList incomes={sortedIncomes} onEdit={handleEditIncome} onDelete={props.deleteIncome} />
                )}
            </div>
          
            <div className="lg:col-span-1 space-y-8">
                {activeTab === 'expenses' ? (
                     <ExpenseForm 
                        addExpense={props.addExpense} 
                        editingExpense={editingExpense}
                        updateExpense={props.updateExpense}
                        clearEditing={clearAllEditing}
                     />
                ) : (
                    <IncomeForm 
                        addIncome={props.addIncome}
                        editingIncome={editingIncome}
                        updateIncome={props.updateIncome}
                        clearEditing={clearAllEditing}
                    />
                )}
               <AIInsights expenses={props.expenses} onExpenseSuggestion={handlePreFillForm}/>
            </div>
        </div>
    );
};

export default TransactionsPage;