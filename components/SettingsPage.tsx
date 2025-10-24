import React, { useState, useRef, useEffect } from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { AllData, Expense, Income, Budget, RecurringIncome, Loan, Currency, NotificationPreferences } from '../types';
import { useCurrency } from '../hooks/useCurrency';

const ToggleSwitch: React.FC<{
  label: string;
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}> = ({ label, enabled, onChange }) => {
  return (
    <label className="flex items-center justify-between cursor-pointer">
      <span className="text-text-primary">{label}</span>
      <div className="relative">
        <input type="checkbox" className="sr-only" checked={enabled} onChange={e => onChange(e.target.checked)} />
        <div className={`block w-14 h-8 rounded-full transition-colors ${enabled ? 'bg-accent' : 'bg-primary'}`}></div>
        <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${enabled ? 'transform translate-x-6' : ''}`}></div>
      </div>
    </label>
  );
};

interface SettingsPageProps {
  expenses: Expense[];
  incomes: Income[];
  budgets: Budget[];
  recurringIncomes: RecurringIncome[];
  loans: Loan[];
  notificationPreferences: NotificationPreferences;
  setNotificationPreferences: React.Dispatch<React.SetStateAction<NotificationPreferences>>;
  onImportData: (data: AllData) => void;
  onSetOpeningBalances: (balances: { income: number, expense: number }) => void;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ 
  expenses, incomes, budgets, recurringIncomes, loans, 
  notificationPreferences, setNotificationPreferences,
  onImportData, onSetOpeningBalances 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [importData, setImportData] = useState<AllData | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { currency, setCurrency } = useCurrency();
  
  const [openingIncome, setOpeningIncome] = useState('');
  const [openingExpense, setOpeningExpense] = useState('');

  useEffect(() => {
    const currentOpeningIncome = incomes.find(i => i.id === 'opening-income')?.amount || 0;
    const currentOpeningExpense = expenses.find(e => e.id === 'opening-expense')?.amount || 0;
    setOpeningIncome(currentOpeningIncome > 0 ? String(currentOpeningIncome) : '');
    setOpeningExpense(currentOpeningExpense > 0 ? String(currentOpeningExpense) : '');
  }, [incomes, expenses]);

  const handleExport = () => {
    const allData: AllData = {
      expenses,
      incomes,
      budgets,
      recurringIncomes,
      loans,
    };
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(allData, null, 2)
    )}`;
    const link = document.createElement("a");
    link.href = jsonString;
    const date = new Date().toISOString().split('T')[0];
    link.download = `ai-finance-dashboard-backup-${date}.json`;
    link.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImportError(null);
    setImportData(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') {
          throw new Error("File could not be read.");
        }
        const parsedData = JSON.parse(text);

        const budgetsAreValid = !parsedData.budgets || parsedData.budgets.every((b: any) => 
            'category' in b && 
            'amount' in b && 
            'period' in b &&
            ['weekly', 'bi-weekly', 'monthly'].includes(b.period)
        );

        // Basic validation
        if (
          'expenses' in parsedData && Array.isArray(parsedData.expenses) &&
          'incomes' in parsedData && Array.isArray(parsedData.incomes) &&
          'budgets' in parsedData && Array.isArray(parsedData.budgets) &&
          'recurringIncomes' in parsedData && Array.isArray(parsedData.recurringIncomes) &&
          'loans' in parsedData && Array.isArray(parsedData.loans) &&
          budgetsAreValid
        ) {
          setImportData(parsedData as AllData);
          setIsModalOpen(true);
        } else {
          throw new Error("Invalid file structure. Make sure it's a valid backup file.");
        }
      } catch (error) {
        setImportError(error instanceof Error ? error.message : "An unknown error occurred during parsing.");
      }
    };
    reader.readAsText(file);

    // Reset file input to allow re-uploading the same file
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  const confirmImport = () => {
    if (importData) {
      onImportData(importData);
      setIsModalOpen(false);
      setImportData(null);
    }
  };

  const handleSaveOpeningBalances = () => {
    const incomeAmount = parseFloat(openingIncome) || 0;
    const expenseAmount = parseFloat(openingExpense) || 0;
    onSetOpeningBalances({ income: incomeAmount, expense: expenseAmount });
  };

  const handlePreferenceChange = (key: keyof NotificationPreferences, value: boolean) => {
    setNotificationPreferences(prev => ({...prev, [key]: value}));
  };

  return (
    <div className="space-y-8">
        <h2 className="text-3xl font-bold text-text-primary">Settings</h2>
        
        <Card>
            <h3 className="text-2xl font-bold mb-4 text-accent">Currency Settings</h3>
            <p className="text-text-secondary mb-6">
                Choose the currency for displaying all financial values in the app.
            </p>
            <div className="max-w-xs">
              <Select id="currency-select" label="Select Currency" value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>
                  <option value="USD">USD - United States Dollar</option>
                  <option value="EUR">EUR - Euro</option>
                  <option value="GBP">GBP - British Pound</option>
                  <option value="JPY">JPY - Japanese Yen</option>
                  <option value="INR">INR - Indian Rupee</option>
              </Select>
            </div>
        </Card>

        <Card>
            <h3 className="text-2xl font-bold mb-4 text-accent">Notification Preferences</h3>
            <p className="text-text-secondary mb-6">
                Choose which alerts you want to receive.
            </p>
            <div className="space-y-4">
                <ToggleSwitch label="Budget Alerts" enabled={notificationPreferences.budget} onChange={v => handlePreferenceChange('budget', v)} />
                <ToggleSwitch label="Upcoming Income" enabled={notificationPreferences.income} onChange={v => handlePreferenceChange('income', v)} />
                <ToggleSwitch label="Loan Reminders" enabled={notificationPreferences.loan} onChange={v => handlePreferenceChange('loan', v)} />
            </div>
        </Card>

        <Card>
            <h3 className="text-2xl font-bold mb-4 text-accent">Opening Balances</h3>
            <p className="text-text-secondary mb-6">
                Set your initial financial balances. This will create a starting point for your records. These values can be updated anytime.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input id="opening-income" label={`Opening Income (${currency})`} type="number" value={openingIncome} onChange={e => setOpeningIncome(e.target.value)} placeholder="e.g., 5000" step="0.01" />
                <Input id="opening-expense" label={`Opening Expense (${currency})`} type="number" value={openingExpense} onChange={e => setOpeningExpense(e.target.value)} placeholder="e.g., 200" step="0.01" />
            </div>
            <Button onClick={handleSaveOpeningBalances} className="w-full mt-6">
                Save Balances
            </Button>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card>
                <h3 className="text-2xl font-bold mb-4 text-accent">Export Data</h3>
                <p className="text-text-secondary mb-6">
                    Download a full backup of all your financial data. Keep this file in a safe place.
                </p>
                <Button onClick={handleExport} className="w-full">
                    Export All Data
                </Button>
            </Card>

            <Card>
                <h3 className="text-2xl font-bold mb-4 text-danger">Import Data</h3>
                <p className="text-text-secondary mb-6">
                    Import data from a backup file. <span className="font-bold">Warning:</span> This will overwrite all your current data. This action cannot be undone.
                </p>
                <Button variant="danger" onClick={() => fileInputRef.current?.click()} className="w-full">
                    Import from File
                </Button>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept=".json"
                    className="hidden"
                />
                {importError && <p className="text-danger text-center mt-4">{importError}</p>}
            </Card>
        </div>
        
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Confirm Import">
            <div className="space-y-4">
                <p className="text-text-secondary">Are you sure you want to import this data? All your current expenses, incomes, budgets, and plans will be replaced by the contents of this file.</p>
                <p className="font-bold text-danger">This action cannot be undone.</p>
                <div className="flex gap-4 pt-4">
                    <Button variant="secondary" onClick={() => setIsModalOpen(false)} className="w-full">
                        Cancel
                    </Button>
                    <Button variant="danger" onClick={confirmImport} className="w-full">
                        Yes, Overwrite Data
                    </Button>
                </div>
            </div>
        </Modal>
    </div>
  );
};

export default SettingsPage;