
import React from 'react';
import { Expense } from '../types';
import ExpenseItem from './ExpenseItem';
import { Card } from './ui/Card';

interface ExpenseListProps {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, onEdit, onDelete }) => {
  return (
    <Card>
        <h2 className="text-2xl font-bold mb-4 text-accent">Recent Transactions</h2>
        {expenses.length === 0 ? (
            <p className="text-text-secondary text-center py-8">No expenses yet. Add one to get started!</p>
        ) : (
            <div className="space-y-3">
                {expenses.map(expense => (
                    <ExpenseItem key={expense.id} expense={expense} onEdit={onEdit} onDelete={onDelete} />
                ))}
            </div>
        )}
    </Card>
  );
};

export default ExpenseList;
