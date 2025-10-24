import React, { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Expense, Income, Budget, RecurringIncome, Loan, AllData, Notification, NotificationPreferences } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Navbar } from './components/Navbar';
import Dashboard from './components/Dashboard';
import TransactionsPage from './components/TransactionsPage';
import BudgetsPage from './components/BudgetsPage';
import PlanningPage from './components/PlanningPage';
import SettingsPage from './components/SettingsPage';
import { ThemeToggle } from './components/ThemeToggle';
import { NotificationBell } from './components/NotificationBell';
import { getPeriodRange } from './utils/dateUtils';


const App: React.FC = () => {
  const [expenses, setExpenses] = useLocalStorage<Expense[]>('expenses', []);
  const [incomes, setIncomes] = useLocalStorage<Income[]>('incomes', []);
  const [budgets, setBudgets] = useLocalStorage<Budget[]>('budgets', []);
  const [recurringIncomes, setRecurringIncomes] = useLocalStorage<RecurringIncome[]>('recurringIncomes', []);
  const [loans, setLoans] = useLocalStorage<Loan[]>('loans', []);
  const [activeView, setActiveView] = useState('dashboard');

  const [notifications, setNotifications] = useLocalStorage<Notification[]>('notifications', []);
  const [notificationPreferences, setNotificationPreferences] = useLocalStorage<NotificationPreferences>('notificationPreferences', {
    budget: true,
    income: true,
    loan: true,
  });

  // Expense Handlers
  const addExpense = (expense: Omit<Expense, 'id'>) => {
    setExpenses(prev => [{ ...expense, id: uuidv4() }, ...prev]);
  };
  const updateExpense = (updatedExpense: Expense) => {
    setExpenses(prev => prev.map(exp => exp.id === updatedExpense.id ? updatedExpense : exp));
  };
  const deleteExpense = useCallback((id: string) => {
    if (id === 'opening-expense') return; // Prevent deletion
    setExpenses(prev => prev.filter(exp => exp.id !== id));
  }, [setExpenses]);

  // Income Handlers
  const addIncome = (income: Omit<Income, 'id'>) => {
    setIncomes(prev => [{ ...income, id: uuidv4() }, ...prev]);
  };
  const updateIncome = (updatedIncome: Income) => {
    setIncomes(prev => prev.map(inc => inc.id === updatedIncome.id ? updatedIncome : inc));
  };
  const deleteIncome = useCallback((id: string) => {
    if (id === 'opening-income') return; // Prevent deletion
    setIncomes(prev => prev.filter(inc => inc.id !== id));
  }, [setIncomes]);
  
  // Budget Handlers
  const upsertBudget = (budget: Omit<Budget, 'id'>) => {
      setBudgets(prev => {
          const existing = prev.find(b => b.category === budget.category);
          if (existing) {
              return prev.map(b => b.category === budget.category ? { ...b, amount: budget.amount, period: budget.period } : b);
          }
          return [...prev, { ...budget, id: uuidv4() }];
      });
  };
  const deleteBudget = useCallback((id: string) => {
    setBudgets(prev => prev.filter(b => b.id !== id));
  }, [setBudgets]);

  // Recurring Income Handlers
  const addRecurringIncome = (income: Omit<RecurringIncome, 'id' | 'lastAdded'>) => {
    setRecurringIncomes(prev => [...prev, { ...income, id: uuidv4(), lastAdded: null }]);
  };
  const deleteRecurringIncome = useCallback((id: string) => {
    setRecurringIncomes(prev => prev.filter(ri => ri.id !== id));
  }, [setRecurringIncomes]);

  // Loan Handlers
  const addLoan = (loan: Omit<Loan, 'id' | 'status' | 'repaymentDate'>) => {
    setLoans(prev => [{ ...loan, id: uuidv4(), status: 'outstanding', repaymentDate: null }, ...prev]);
  };
  const updateLoan = useCallback((id: string, status: 'repaid' | 'outstanding') => {
    setLoans(prev => prev.map(loan => 
      loan.id === id 
        ? { ...loan, status, repaymentDate: status === 'repaid' ? new Date().toISOString().split('T')[0] : null } 
        : loan
    ));
  }, [setLoans]);

  // Data Import Handler
  const handleImportData = (data: AllData) => {
    setExpenses(data.expenses || []);
    setIncomes(data.incomes || []);
    setBudgets(data.budgets || []);
    setRecurringIncomes(data.recurringIncomes || []);
    setLoans(data.loans || []);
    setNotifications([]); // Clear notifications on new data
    alert('Data imported successfully!');
    setActiveView('dashboard');
  };

  const handleSetOpeningBalances = (balances: { income: number; expense: number }) => {
    // Remove existing opening balances
    const filteredExpenses = expenses.filter(e => e.id !== 'opening-expense');
    const filteredIncomes = incomes.filter(i => i.id !== 'opening-income');

    // Add new opening income if amount > 0
    if (balances.income > 0) {
      filteredIncomes.push({
        id: 'opening-income',
        description: 'Opening Income Balance',
        amount: balances.income,
        date: '2000-01-01',
      });
    }

    // Add new opening expense if amount > 0
    if (balances.expense > 0) {
      filteredExpenses.push({
        id: 'opening-expense',
        description: 'Opening Expense Balance',
        amount: balances.expense,
        category: 'Other',
        date: '2000-01-01',
      });
    }
    
    setIncomes(filteredIncomes);
    setExpenses(filteredExpenses);
    alert('Opening balances saved!');
  };

  // Notification Handlers
  const markNotificationAsRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, [setNotifications]);

  const markAllNotificationsAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, [setNotifications]);

  // FIX: Updated addNotification to accept a full Notification object.
  // This resolves a type error and a logical bug where deterministic IDs were being replaced by UUIDs,
  // causing duplicate notifications.
  const addNotification = useCallback((notification: Notification) => {
    setNotifications(prev => [notification, ...prev]);
  }, [setNotifications]);

  // Effect for processing recurring incomes
  useEffect(() => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth(); // 0-11
    const currentDate = today.getDate();
    const currentMonthMarker = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
    
    let needsUpdate = false;
    const updatedRecurringIncomes = [...recurringIncomes];
    const newIncomesToAdd: Omit<Income, 'id'>[] = [];

    updatedRecurringIncomes.forEach((ri, index) => {
      if (ri.dayOfMonth <= currentDate && ri.lastAdded !== currentMonthMarker) {
          newIncomesToAdd.push({
            description: `(Recurring) ${ri.description}`,
            amount: ri.amount,
            date: new Date(currentYear, currentMonth, ri.dayOfMonth).toISOString().split('T')[0],
          });
          updatedRecurringIncomes[index] = { ...ri, lastAdded: currentMonthMarker };
          needsUpdate = true;
      }
    });

    if (needsUpdate) {
      setIncomes(prev => [...newIncomesToAdd.map(inc => ({...inc, id: uuidv4()})), ...prev]);
      setRecurringIncomes(updatedRecurringIncomes);
    }
  }, []); // Runs once on app load

  // Effect for generating notifications
  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const checkAndAddNotification = (id: string, message: string, type: Notification['type']) => {
        if (!notifications.some(n => n.id === id)) {
            addNotification({ id, message, type, read: false, date: new Date().toISOString() });
        }
    };
    
    // Budget Notifications
    if (notificationPreferences.budget) {
        budgets.forEach(budget => {
            const { start, end } = getPeriodRange(budget.period);
            const periodIdentifier = start.toISOString().split('T')[0];
            const notificationId = `budget-${budget.id}-${periodIdentifier}`;

            const spent = expenses
                .filter(e => e.category === budget.category && new Date(e.date) >= start && new Date(e.date) <= end)
                .reduce((sum, e) => sum + e.amount, 0);

            if (spent / budget.amount > 0.85) {
                checkAndAddNotification(notificationId, `You've used over 85% of your ${budget.category} budget for this ${budget.period}.`, 'budget');
            }
        });
    }

    // Recurring Income Notifications
    if (notificationPreferences.income) {
      const twoDaysFromNow = new Date(today);
      twoDaysFromNow.setDate(today.getDate() + 2);

      recurringIncomes.forEach(ri => {
        const incomeDateThisMonth = new Date(today.getFullYear(), today.getMonth(), ri.dayOfMonth);
        if (incomeDateThisMonth > today && incomeDateThisMonth <= twoDaysFromNow) {
          const notificationId = `income-${ri.id}-${today.getFullYear()}-${today.getMonth()}`;
          checkAndAddNotification(notificationId, `Recurring income "${ri.description}" will be added in 2 days.`, 'income');
        }
      });
    }

    // Loan Due Date Notifications
    if (notificationPreferences.loan) {
      const oneWeekFromNow = new Date(today);
      oneWeekFromNow.setDate(today.getDate() + 7);

      loans.forEach(loan => {
        if (loan.status === 'outstanding' && loan.dueDate) {
          const dueDate = new Date(loan.dueDate + 'T00:00:00');
          if (dueDate > today && dueDate <= oneWeekFromNow) {
            const notificationId = `loan-${loan.id}`;
            const message = loan.type === 'borrowed' 
              ? `A payment for your loan from ${loan.person} is due in a week.`
              : `A payment from ${loan.person} for money you lent is due in a week.`
            checkAndAddNotification(notificationId, message, 'loan');
          }
        }
      });
    }
  }, [expenses, budgets, recurringIncomes, loans, notificationPreferences, addNotification, notifications]);


  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard expenses={expenses} incomes={incomes} budgets={budgets} loans={loans} />;
      case 'transactions':
        return <TransactionsPage 
                  expenses={expenses}
                  addExpense={addExpense}
                  updateExpense={updateExpense}
                  deleteExpense={deleteExpense}
                  incomes={incomes}
                  addIncome={addIncome}
                  updateIncome={updateIncome}
                  deleteIncome={deleteIncome}
                />;
      case 'budgets':
        return <BudgetsPage 
                  budgets={budgets} 
                  expenses={expenses}
                  upsertBudget={upsertBudget}
                  deleteBudget={deleteBudget}
                />;
      case 'planning':
        return <PlanningPage 
                  recurringIncomes={recurringIncomes}
                  addRecurringIncome={addRecurringIncome}
                  deleteRecurringIncome={deleteRecurringIncome}
                  loans={loans}
                  addLoan={addLoan}
                  updateLoan={updateLoan}
                />
      case 'settings':
        return <SettingsPage
                  expenses={expenses}
                  incomes={incomes}
                  budgets={budgets}
                  recurringIncomes={recurringIncomes}
                  loans={loans}
                  notificationPreferences={notificationPreferences}
                  setNotificationPreferences={setNotificationPreferences}
                  onImportData={handleImportData}
                  onSetOpeningBalances={handleSetOpeningBalances}
                />
      default:
        return <Dashboard expenses={expenses} incomes={incomes} budgets={budgets} loans={loans} />;
    }
  };

  return (
    <div className="min-h-screen bg-primary font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6 flex flex-col sm:flex-row justify-between sm:items-center">
          <div className="flex-grow">
            <h1 className="text-4xl font-bold text-accent">AI Finance Dashboard</h1>
            <p className="text-text-secondary mt-1">Your smart financial companion.</p>
          </div>
          <div className="mt-4 sm:mt-0 flex items-center gap-2">
            <NotificationBell 
              notifications={notifications}
              onMarkAsRead={markNotificationAsRead}
              onMarkAllAsRead={markAllNotificationsAsRead}
            />
            <ThemeToggle />
          </div>
        </header>

        <Navbar activeView={activeView} setActiveView={setActiveView} />

        <main>
          {renderContent()}
        </main>
      </div>
    </div>
  );
};


export default App;
