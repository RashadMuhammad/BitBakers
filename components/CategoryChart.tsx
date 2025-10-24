import React, { useMemo, useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Expense } from '../types';
import { useTheme } from '../hooks/useTheme';
import { useCurrency } from '../hooks/useCurrency';

const COLORS = ['#00B4D8', '#0077B6', '#90E0EF', '#ADE8F4', '#CAF0F8'];

// FIX: Define props interface for the component.
interface CategoryChartProps {
  expenses: Expense[];
}

const CategoryChart: React.FC<CategoryChartProps> = ({ expenses }) => {
  const { theme } = useTheme();
  const { formatCurrency } = useCurrency();
  const [chartColors, setChartColors] = useState({
      tooltipBg: '#1B263B',
      tooltipText: '#E0E1DD',
      legendText: '#778DA9'
  });

  useEffect(() => {
    // We need a small delay to ensure CSS variables are applied before we read them
    setTimeout(() => {
        const style = getComputedStyle(document.documentElement);
        setChartColors({
          tooltipBg: style.getPropertyValue('--color-secondary').trim(),
          tooltipText: style.getPropertyValue('--color-text-primary').trim(),
          legendText: style.getPropertyValue('--color-text-secondary').trim()
        });
    }, 50);
  }, [theme]);
  
  const data = useMemo(() => {
    // FIX: Explicitly type the accumulator in reduce to ensure correct type inference for `value`.
    const categoryTotals = expenses.reduce((acc: { [key: string]: number }, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {});

    return Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a,b) => b.value - a.value);
  }, [expenses]);

  if(data.length === 0) {
      return <div className="flex items-center justify-center h-full text-text-secondary">No data for chart</div>
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          outerRadius={80}
          fill="#8884d8"
          dataKey="value"
          nameKey="name"
          stroke="var(--color-secondary)"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
            contentStyle={{
                backgroundColor: chartColors.tooltipBg,
                border: `1px solid ${chartColors.legendText}`,
                borderRadius: '0.5rem',
             }}
            labelStyle={{ color: chartColors.tooltipText, fontWeight: 'bold' }}
            itemStyle={{ color: 'var(--color-accent)' }}
            formatter={(value: number) => formatCurrency(value)}
        />
        <Legend 
            iconSize={10} 
            layout="vertical" 
            verticalAlign="middle" 
            align="right" 
            wrapperStyle={{ color: chartColors.legendText, paddingLeft: '10px' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default CategoryChart;