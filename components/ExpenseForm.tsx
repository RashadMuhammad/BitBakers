import React, { useState, useEffect } from 'react';
import { Expense, ExpenseCategory } from '../types';
import { CATEGORIES } from '../constants';
import { suggestCategory } from '../services/geminiService';
import { Card } from './ui/Card';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Button } from './ui/Button';
import { Spinner } from './ui/Spinner';
import { useCurrency } from '../hooks/useCurrency';

interface ExpenseFormProps {
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  editingExpense: Expense | null;
  updateExpense: (expense: Expense) => void;
  clearEditing: () => void;
}

const SparkleIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"></path><path d="M22 2L20 7"></path><path d="M7 2L2 7"></path></svg>
);

const ExpenseForm: React.FC<ExpenseFormProps> = ({ addExpense, editingExpense, updateExpense, clearEditing }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Other');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const { currency } = useCurrency();

  useEffect(() => {
    if (editingExpense) {
      setDescription(editingExpense.description);
      setAmount(String(editingExpense.amount));
      setCategory(editingExpense.category as ExpenseCategory);
      setDate(editingExpense.date);
    } else {
      resetForm();
    }
  }, [editingExpense]);

  const resetForm = () => {
    setDescription('');
    setAmount('');
    setCategory('Other');
    setDate(new Date().toISOString().split('T')[0]);
    clearEditing();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;

    const expenseData = {
      description,
      amount: parseFloat(amount),
      category,
      date,
    };

    if (editingExpense) {
      if(editingExpense.id.startsWith('temp-')) {
          addExpense(expenseData);
      } else {
          updateExpense({ ...expenseData, id: editingExpense.id });
      }
    } else {
      addExpense(expenseData);
    }
    resetForm();
  };
  
  const handleSuggestCategory = async () => {
    if(!description) return;
    setIsSuggesting(true);
    try {
        const suggested = await suggestCategory(description);
        if(suggested && CATEGORIES.includes(suggested as ExpenseCategory)) {
            setCategory(suggested as ExpenseCategory);
        }
    } catch(error) {
        console.error("Failed to suggest category:", error);
    } finally {
        setIsSuggesting(false);
    }
  };


  return (
    <Card>
      <h2 className="text-2xl font-bold mb-4 text-accent">{editingExpense ? 'Edit Expense' : 'Add Expense'}</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input id="description" label="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g., Coffee with friend" required />
        <Input id="amount" label="Amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={`0.00 in ${currency}`} required step="0.01" />
        <div className="relative">
          <Select id="category" label="Category" value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)}>
            {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </Select>
           <button type="button" onClick={handleSuggestCategory} disabled={!description || isSuggesting} className="absolute right-1 bottom-1 p-2 bg-primary text-accent rounded-md disabled:text-gray-500 disabled:cursor-not-allowed hover:bg-secondary">
             {isSuggesting ? <Spinner size="sm"/> : <SparkleIcon />}
           </button>
        </div>
        <Input id="date" label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        <div className="flex gap-4 pt-2">
            <Button type="submit" className="w-full">
                {editingExpense ? 'Update' : 'Add'}
            </Button>
            {editingExpense && (
                <Button type="button" variant="secondary" onClick={resetForm} className="w-full">
                    Cancel
                </Button>
            )}
        </div>
      </form>
    </Card>
  );
};

export default ExpenseForm;