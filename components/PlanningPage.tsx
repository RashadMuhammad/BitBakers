import React, { useState, useMemo } from 'react';
import { RecurringIncome, Loan } from '../types';
import { Card } from './ui/Card';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Button } from './ui/Button';
import { useCurrency } from '../hooks/useCurrency';

// Props from App.tsx
interface PlanningPageProps {
    recurringIncomes: RecurringIncome[];
    addRecurringIncome: (income: Omit<RecurringIncome, 'id' | 'lastAdded'>) => void;
    deleteRecurringIncome: (id: string) => void;
    loans: Loan[];
    addLoan: (loan: Omit<Loan, 'id' | 'status' | 'repaymentDate'>) => void;
    updateLoan: (id: string, status: 'repaid' | 'outstanding') => void;
}

const TrashIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>;

// Component for Recurring Income
const RecurringIncomeManager: React.FC<{
    recurringIncomes: RecurringIncome[],
    addRecurringIncome: (income: Omit<RecurringIncome, 'id' | 'lastAdded'>) => void,
    deleteRecurringIncome: (id: string) => void,
}> = ({ recurringIncomes, addRecurringIncome, deleteRecurringIncome }) => {
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [dayOfMonth, setDayOfMonth] = useState('1');
    const { formatCurrency, currency } = useCurrency();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!description || !amount) return;
        addRecurringIncome({
            description,
            amount: parseFloat(amount),
            dayOfMonth: parseInt(dayOfMonth),
        });
        setDescription('');
        setAmount('');
        setDayOfMonth('1');
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
                <Card>
                    <h3 className="text-2xl font-bold mb-4 text-accent">Add Recurring Income</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Input id="ri-desc" label="Description" value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g., Monthly Salary" required />
                        <Input id="ri-amount" label="Amount" type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder={`2000.00 in ${currency}`} required step="0.01" />
                        <Input id="ri-day" label="Day of Month" type="number" value={dayOfMonth} onChange={e => setDayOfMonth(e.target.value)} min="1" max="31" required />
                        <Button type="submit" className="w-full">Add Automation</Button>
                    </form>
                </Card>
            </div>
            <div className="lg:col-span-2">
                <Card>
                    <h3 className="text-2xl font-bold mb-4 text-accent">Active Automations</h3>
                    {recurringIncomes.length === 0 ? (
                        <p className="text-text-secondary text-center py-8">No recurring income set up.</p>
                    ) : (
                        <div className="space-y-3">
                            {recurringIncomes.map(ri => (
                                <div key={ri.id} className="bg-primary p-4 rounded-lg flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold text-text-primary">{ri.description}</p>
                                        <p className="text-sm text-text-secondary">Day {ri.dayOfMonth} of each month</p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <p className="font-bold text-lg text-success">+{formatCurrency(ri.amount)}</p>
                                        <button onClick={() => deleteRecurringIncome(ri.id)} className="p-2 text-text-secondary hover:text-danger"><TrashIcon /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
};

// Component for Loans and Debts
const LoansManager: React.FC<{
    loans: Loan[],
    addLoan: (loan: Omit<Loan, 'id' | 'status' | 'repaymentDate'>) => void,
    updateLoan: (id: string, status: 'repaid' | 'outstanding') => void,
}> = ({ loans, addLoan, updateLoan }) => {
    const [type, setType] = useState<'lent' | 'borrowed'>('lent');
    const [person, setPerson] = useState('');
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [dueDate, setDueDate] = useState('');
    const { formatCurrency, currency } = useCurrency();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(!person || !amount) return;
        addLoan({ type, person, amount: parseFloat(amount), date, dueDate });
        setPerson('');
        setAmount('');
        setDueDate('');
    };

    const { lent, borrowed } = useMemo(() => {
        const outstanding = loans.filter(l => l.status === 'outstanding');
        return {
            lent: outstanding.filter(l => l.type === 'lent'),
            borrowed: outstanding.filter(l => l.type === 'borrowed'),
        }
    }, [loans]);

    const LoanList: React.FC<{title: string, items: Loan[], colorClass: string}> = ({title, items, colorClass}) => (
        <Card>
            <h3 className={`text-2xl font-bold mb-4 ${colorClass}`}>{title}</h3>
            {items.length === 0 ? (
                <p className="text-text-secondary text-center py-8">None at the moment.</p>
            ) : (
                <div className="space-y-3">
                    {items.map(l => (
                         <div key={l.id} className="bg-primary p-4 rounded-lg">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-semibold text-text-primary">{l.person}</p>
                                    <p className="text-sm text-text-secondary">
                                        {new Date(l.date + 'T00:00:00').toLocaleDateString()}
                                        {l.dueDate && ` (Due: ${new Date(l.dueDate + 'T00:00:00').toLocaleDateString()})`}
                                    </p>
                                </div>
                                <p className={`font-bold text-lg ${colorClass}`}>{formatCurrency(l.amount)}</p>
                            </div>
                            <Button variant="secondary" onClick={() => updateLoan(l.id, 'repaid')} className="w-full mt-3 text-sm h-8">Mark as Repaid</Button>
                         </div>
                    ))}
                </div>
            )}
        </Card>
    );

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
                <Card>
                    <h3 className="text-2xl font-bold mb-4 text-accent">Track a Loan/Debt</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Select id="loan-type" label="Type" value={type} onChange={e => setType(e.target.value as 'lent' | 'borrowed')}>
                            <option value="lent">I Lent Money</option>
                            <option value="borrowed">I Borrowed Money</option>
                        </Select>
                        <Input id="loan-person" label="Person" value={person} onChange={e => setPerson(e.target.value)} placeholder="e.g., John Doe" required />
                        <Input id="loan-amount" label="Amount" type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder={`100.00 in ${currency}`} required step="0.01" />
                        <Input id="loan-date" label="Date" type="date" value={date} onChange={e => setDate(e.target.value)} required />
                        <Input id="loan-due-date" label="Due Date (Optional)" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
                        <Button type="submit" className="w-full">Add Record</Button>
                    </form>
                </Card>
            </div>
            <div className="lg:col-span-2 space-y-8">
                <LoanList title="Money Lent (Assets)" items={lent} colorClass="text-accent" />
                <LoanList title="Money Borrowed (Liabilities)" items={borrowed} colorClass="text-orange-400" />
            </div>
        </div>
    );
};

const PlanningPage: React.FC<PlanningPageProps> = (props) => {
    const [activeTab, setActiveTab] = useState<'recurring' | 'loans'>('recurring');
    
    const TabButton: React.FC<{tabName: 'recurring' | 'loans', children: React.ReactNode}> = ({tabName, children}) => (
        <button 
            onClick={() => setActiveTab(tabName)}
            className={`px-4 py-2 text-lg font-semibold rounded-t-lg transition-colors ${activeTab === tabName ? 'bg-secondary text-accent' : 'bg-transparent text-text-secondary hover:text-text-primary'}`}
        >
            {children}
        </button>
    );

    return (
        <div>
            <div className="flex border-b border-secondary mb-8">
                <TabButton tabName="recurring">Recurring Income</TabButton>
                <TabButton tabName="loans">Lending & Borrowing</TabButton>
            </div>

            {activeTab === 'recurring' ? (
                <RecurringIncomeManager 
                    recurringIncomes={props.recurringIncomes}
                    addRecurringIncome={props.addRecurringIncome}
                    deleteRecurringIncome={props.deleteRecurringIncome}
                />
            ) : (
                <LoansManager 
                    loans={props.loans}
                    addLoan={props.addLoan}
                    updateLoan={props.updateLoan}
                />
            )}
        </div>
    );
};

export default PlanningPage;