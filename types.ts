// FIX: Removed incorrect import which caused a circular dependency.
// `ExpenseCategory` is defined and exported in this file.

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
}

export interface Income {
  id: string;
  description: string;
  amount: number;
  date: string; // YYYY-MM-DD
}

export type BudgetPeriod = 'weekly' | 'bi-weekly' | 'monthly';

export interface Budget {
    id: string;
    category: ExpenseCategory;
    amount: number;
    period: BudgetPeriod;
}

export interface RecurringIncome {
    id:string;
    description: string;
    amount: number;
    dayOfMonth: number; // 1-31
    lastAdded: string | null; // YYYY-MM
}

export interface Loan {
    id: string;
    type: 'lent' | 'borrowed';
    person: string;
    amount: number;
    date: string; // YYYY-MM-DD
    dueDate?: string | null; // YYYY-MM-DD
    status: 'outstanding' | 'repaid';
    repaymentDate?: string | null; // YYYY-MM-DD
}

export type ExpenseCategory = 
  | 'Food'
  | 'Transport'
  | 'Housing'
  | 'Utilities'
  | 'Health'
  | 'Entertainment'
  | 'Shopping'
  | 'Other';

export interface AllData {
  expenses: Expense[];
  incomes: Income[];
  budgets: Budget[];
  recurringIncomes: RecurringIncome[];
  loans: Loan[];
}

export type Currency = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'INR';

export type NotificationType = 'budget' | 'income' | 'loan';

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  date: string; // ISO string
  read: boolean;
}

export interface NotificationPreferences {
  budget: boolean;
  income: boolean;
  loan: boolean;
}
