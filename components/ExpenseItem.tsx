import React from 'react';
import { Expense } from '../types';
import { useCurrency } from '../hooks/useCurrency';

interface ExpenseItemProps {
  expense: Expense;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

const EditIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>;
const TrashIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>;


const ExpenseItem: React.FC<ExpenseItemProps> = ({ expense, onEdit, onDelete }) => {
  const { formatCurrency } = useCurrency();
  const formattedDate = new Date(expense.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const isOpeningBalance = expense.id === 'opening-expense';

  return (
    <div className="bg-primary p-4 rounded-lg flex items-center justify-between transition-all hover:bg-opacity-80">
      <div className="flex items-center gap-4">
        <div>
          <p className="font-semibold text-text-primary">{expense.description}</p>
          <p className="text-sm text-text-secondary">{formattedDate} &bull; {expense.category}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <p className="font-bold text-lg text-danger">-{formatCurrency(expense.amount)}</p>
        <div className="flex gap-2">
           <button 
             onClick={() => onEdit(expense)} 
             className="p-2 text-text-secondary hover:text-accent transition-colors disabled:text-gray-600 disabled:cursor-not-allowed"
             disabled={isOpeningBalance}
             title={isOpeningBalance ? "Opening balance cannot be edited." : "Edit expense"}
            >
              <EditIcon />
            </button>
           <button 
             onClick={() => onDelete(expense.id)} 
             className="p-2 text-text-secondary hover:text-danger transition-colors disabled:text-gray-600 disabled:cursor-not-allowed"
             disabled={isOpeningBalance}
             title={isOpeningBalance ? "Opening balance cannot be deleted." : "Delete expense"}
            >
              <TrashIcon />
            </button>
        </div>
      </div>
    </div>
  );
};

export default ExpenseItem;