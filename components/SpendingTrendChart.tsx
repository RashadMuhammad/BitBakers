import React, { useMemo, useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Expense, Income } from '../types';
import { useTheme } from '../hooks/useTheme';
import { useCurrency } from '../hooks/useCurrency';

// FIX: Define props interface for the component.
interface SpendingTrendChartProps {
    expenses: Expense[];
    incomes: Income[];
}

const SpendingTrendChart: React.FC<SpendingTrendChartProps> = ({ expenses, incomes }) => {
    const { theme } = useTheme();
    const { formatCurrency, currency } = useCurrency();
    const [chartColors, setChartColors] = useState({
        tooltipBg: '#1B263B',
        gridStroke: '#1B263B',
        axisText: '#778DA9',
        tooltipText: '#E0E1DD'
    });

    useEffect(() => {
        // We need a small delay to ensure CSS variables are applied before we read them
        setTimeout(() => {
            const style = getComputedStyle(document.documentElement);
            setChartColors({
                tooltipBg: style.getPropertyValue('--color-secondary').trim(),
                gridStroke: style.getPropertyValue('--color-secondary').trim(),
                axisText: style.getPropertyValue('--color-text-secondary').trim(),
                tooltipText: style.getPropertyValue('--color-text-primary').trim()
            });
        }, 50);
    }, [theme]);

    const data = useMemo(() => {
        const monthlyData: { [key: string]: { name: string; income: number; expense: number } } = {};
        const today = new Date();
        
        for (let i = 5; i >= 0; i--) {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const monthKey = d.toLocaleString('default', { month: 'short', year: '2-digit' });
            monthlyData[monthKey] = { name: monthKey, income: 0, expense: 0 };
        }

        incomes.forEach(income => {
            const incomeDate = new Date(income.date);
            const monthKey = incomeDate.toLocaleString('default', { month: 'short', year: '2-digit' });
            if (monthlyData[monthKey]) {
                monthlyData[monthKey].income += income.amount;
            }
        });

        expenses.forEach(expense => {
            const expenseDate = new Date(expense.date);
            const monthKey = expenseDate.toLocaleString('default', { month: 'short', year: '2-digit' });
            if (monthlyData[monthKey]) {
                monthlyData[monthKey].expense += expense.amount;
            }
        });

        return Object.values(monthlyData);
    }, [expenses, incomes]);

    if(expenses.length === 0 && incomes.length === 0) {
        return <div className="flex items-center justify-center h-full text-text-secondary">No data for chart</div>
    }

    return (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.gridStroke} />
                <XAxis dataKey="name" tick={{ fill: chartColors.axisText }} />
                <YAxis tick={{ fill: chartColors.axisText }} tickFormatter={(value) => new Intl.NumberFormat('en-US', { style: 'currency', currency, notation: 'compact', compactDisplay: 'short' }).format(value as number)} />
                <Tooltip 
                    cursor={{fill: 'var(--color-highlight)'}}
                    contentStyle={{ 
                        backgroundColor: chartColors.tooltipBg,
                        border: `1px solid ${chartColors.axisText}`,
                        borderRadius: '0.5rem',
                    }}
                    labelStyle={{ color: chartColors.tooltipText, fontWeight: 'bold' }}
                    formatter={(value: number) => formatCurrency(value)}
                />
                <Legend wrapperStyle={{ color: chartColors.axisText, paddingTop: '10px' }} />
                <Bar dataKey="income" fill="var(--color-success)" name="Income" />
                <Bar dataKey="expense" fill="var(--color-danger)" name="Expense" />
            </BarChart>
        </ResponsiveContainer>
    );
};

export default SpendingTrendChart;