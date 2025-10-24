import React, { useState } from 'react';
import { getSpendingInsights, analyzeReceipt, parseTransactions } from '../services/geminiService';
import { Expense, ExpenseCategory } from '../types';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';
import { Spinner } from './ui/Spinner';
import { useCurrency } from '../hooks/useCurrency';

interface AIInsightsProps {
    expenses: Expense[];
    onExpenseSuggestion: (expenseData: Partial<Omit<Expense, 'id'>>) => void;
}
interface Insight {
    title: string;
    finding: string;
    suggestion: string;
}

const SparkleIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"></path><path d="M22 2L20 7"></path><path d="M7 2L2 7"></path></svg>
);

const ScanIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 7V5a2 2 0 0 1 2-2h2"></path><path d="M17 3h2a2 2 0 0 1 2 2v2"></path><path d="M21 17v2a2 2 0 0 1-2 2h-2"></path><path d="M7 21H5a2 2 0 0 1-2-2v-2"></path><path d="M7 12a5 5 0 0 1 10 0"></path><path d="M12 18a2 2 0 0 0-2 2"></path></svg>
);

const ImportIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.37 2.63 14 7l-1.5-1.5M14 7l-4 4"/></svg>
);

const AIInsights: React.FC<AIInsightsProps> = ({ expenses, onExpenseSuggestion }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [isInsightsModalOpen, setInsightsModalOpen] = useState(false);
    const [isImportModalOpen, setImportModalOpen] = useState(false);
    const [modalContent, setModalContent] = useState<Insight[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const { formatCurrency } = useCurrency();
    
    const [isScanning, setIsScanning] = useState(false);
    const [scanResult, setScanResult] = useState<Partial<Expense> | null>(null);
    const [scanError, setScanError] = useState<string | null>(null);

    const [importText, setImportText] = useState('');
    const [isParsing, setIsParsing] = useState(false);
    const [parsedExpenses, setParsedExpenses] = useState<Partial<Expense>[]>([]);
    const [parseError, setParseError] = useState<string | null>(null);

    const handleGetInsights = async () => {
        if(expenses.length < 5) {
            setError("You need at least 5 expenses to get meaningful insights.");
            setModalContent(null);
            setInsightsModalOpen(true);
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const insights = await getSpendingInsights(expenses);
            setModalContent(insights);
        } catch (e) {
            setError("Failed to get insights from AI. Please try again.");
            console.error(e);
        } finally {
            setIsLoading(false);
            setInsightsModalOpen(true);
        }
    };
    
    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve((reader.result as string).split(',')[1]);
            reader.onerror = error => reject(error);
        });
    }

    const handleReceiptUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsScanning(true);
        setScanResult(null);
        setScanError(null);
        
        try {
            const base64Image = await fileToBase64(file);
            const result = await analyzeReceipt(base64Image, file.type);
            setScanResult(result);
        } catch (e) {
            setScanError("Failed to analyze receipt. Please try another image.");
            console.error(e);
        } finally {
            setIsScanning(false);
        }
    };

    const handleParseTransactions = async () => {
        if (!importText) return;
        setIsParsing(true);
        setParseError(null);
        setParsedExpenses([]);
        try {
            const results = await parseTransactions(importText);
            setParsedExpenses(results);
        } catch (e) {
            setParseError("Failed to parse transactions. Please check the text and try again.");
            console.error(e);
        } finally {
            setIsParsing(false);
        }
    };
    
    const addScannedExpense = (expenseData: Partial<Omit<Expense, 'id'>>) => {
        onExpenseSuggestion(expenseData);
        setScanResult(null); // Clear single scan result
        setParsedExpenses(prev => prev.filter(p => p !== expenseData)); // Remove from parsed list
        if(parsedExpenses.length <= 1) { // Close modal if it was the last one
            setImportModalOpen(false);
        }
    };

    return (
        <Card>
            <h2 className="text-2xl font-bold mb-4 text-accent flex items-center gap-2"><SparkleIcon/> AI Features</h2>
            <div className="space-y-4">
                <Button onClick={handleGetInsights} disabled={isLoading || expenses.length === 0} className="w-full">
                    {isLoading ? <Spinner size="sm"/> : 'Get Spending Insights'}
                </Button>
                
                <div className="text-center">
                    <label htmlFor="receipt-upload" className="w-full bg-secondary text-text-primary hover:bg-gray-700 focus:ring-gray-500 px-4 py-2 rounded-lg font-semibold transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-primary flex items-center justify-center gap-2 cursor-pointer">
                        {isScanning ? <Spinner size="sm"/> : <ScanIcon className="w-5 h-5"/>}
                        Scan Receipt
                    </label>
                    <input id="receipt-upload" type="file" className="hidden" onChange={handleReceiptUpload} accept="image/*" />
                </div>

                <Button variant="secondary" onClick={() => setImportModalOpen(true)} className="w-full">
                    <ImportIcon className="w-5 h-5" />
                    Import Transactions
                </Button>
                
                {scanError && <p className="text-danger text-sm text-center">{scanError}</p>}
                
                {scanResult && (
                    <div className="bg-primary p-4 rounded-lg space-y-3">
                        <h4 className="font-bold text-center">Receipt Scanned!</h4>
                        <p><span className="font-semibold text-text-secondary">Item:</span> {scanResult.description}</p>
                        <p><span className="font-semibold text-text-secondary">Amount:</span> {formatCurrency(scanResult.amount ?? 0)}</p>
                        <p><span className="font-semibold text-text-secondary">Date:</span> {scanResult.date}</p>
                        <Button onClick={() => addScannedExpense(scanResult)} className="w-full text-sm py-1.5">Add as Expense</Button>
                    </div>
                )}
            </div>

            <Modal isOpen={isInsightsModalOpen} onClose={() => setInsightsModalOpen(false)} title="AI Spending Insights">
                {error && <p className="text-danger">{error}</p>}
                {modalContent && (
                    <div className="space-y-4">
                        {modalContent.map((insight, index) => (
                            <div key={index} className="bg-primary p-4 rounded-lg">
                                <h3 className="font-bold text-accent">{insight.title}</h3>
                                <p className="text-text-primary mt-1"><span className="font-semibold">Finding:</span> {insight.finding}</p>
                                <p className="text-text-secondary mt-1"><span className="font-semibold">Suggestion:</span> {insight.suggestion}</p>
                            </div>
                        ))}
                    </div>
                )}
            </Modal>
            
            <Modal isOpen={isImportModalOpen} onClose={() => setImportModalOpen(false)} title="Import Transactions">
                <div className="space-y-4">
                    <p className="text-text-secondary text-sm">Paste transaction details from an email or statement, and our AI will parse them for you.</p>
                    <textarea 
                        value={importText}
                        onChange={(e) => setImportText(e.target.value)}
                        rows={8}
                        className="w-full bg-primary border border-secondary rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                        placeholder="e.g., Uber trip on 2024-08-15 for $24.50, Starbucks Coffee, $5.75 on Aug 14"
                    />
                    <Button onClick={handleParseTransactions} disabled={isParsing || !importText} className="w-full">
                        {isParsing ? <Spinner size="sm"/> : 'Parse Transactions'}
                    </Button>

                    {parseError && <p className="text-danger text-sm text-center">{parseError}</p>}
                    
                    {parsedExpenses.length > 0 && (
                        <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                             <h4 className="font-bold text-center text-accent">Parsed Expenses</h4>
                             {parsedExpenses.map((exp, idx) => (
                                <div key={idx} className="bg-primary p-3 rounded-lg space-y-2">
                                    <p><span className="font-semibold text-text-secondary">Item:</span> {exp.description}</p>
                                    <p><span className="font-semibold text-text-secondary">Amount:</span> {formatCurrency(exp.amount ?? 0)}</p>
                                    <p><span className="font-semibold text-text-secondary">Date:</span> {exp.date}</p>
                                    <p><span className="font-semibold text-text-secondary">Category:</span> {exp.category}</p>
                                    <Button onClick={() => addScannedExpense(exp)} className="w-full text-sm py-1.5">Add as Expense</Button>
                                </div>
                             ))}
                        </div>
                    )}
                </div>
            </Modal>
        </Card>
    );
};

export default AIInsights;