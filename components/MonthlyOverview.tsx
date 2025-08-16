import React, { useState, useMemo } from 'react';
import { MonthlySummary, Transaction } from '../types';
import PieChartCard from './PieChartCard';
import TransactionsTable from './TransactionsTable';

interface MonthlyOverviewProps {
  allTransactions: Transaction[];
  monthlyData: (selectedMonth: string, exchangeRate: number) => MonthlySummary | null;
  availableMonths: string[];
}

const MonthlyOverview: React.FC<MonthlyOverviewProps> = ({ allTransactions, monthlyData, availableMonths }) => {
  const [selectedMonth, setSelectedMonth] = useState<string>(availableMonths[0] || '');
  const [exchangeRate, setExchangeRate] = useState<number>(0.95);
  const [viewCurrency, setViewCurrency] = useState<'EUR'|'CHF'>('EUR');
  
  const data = useMemo(() => {
      if (!selectedMonth) return null;
      return monthlyData(selectedMonth, exchangeRate);
  }, [selectedMonth, exchangeRate, monthlyData]);

  const allCategories = useMemo(() => {
    const categories = new Set<string>();
    if(data) {
        [...data.eur.income, ...data.eur.expense, ...data.chf.income, ...data.chf.expense].forEach(item => categories.add(item.name));
    }
    return Array.from(categories);
  }, [data]);

  const filteredTransactions = useMemo(() => {
    if(!selectedMonth) return [];
    const year = parseInt(selectedMonth.split('-')[0]);
    const month = parseInt(selectedMonth.split('-')[1]) - 1;
    return allTransactions.filter(t => t.date.getFullYear() === year && t.date.getMonth() === month);
  }, [selectedMonth, allTransactions]);

  if (!data) {
    return <div className="text-center p-8 bg-secondary rounded-lg">Select a month to see the analysis.</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-secondary p-4 rounded-xl shadow-lg">
        <div className="flex items-center gap-4">
          <label htmlFor="month-select" className="font-semibold">Month:</label>
          <select
            id="month-select"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-primary border border-accent rounded-md px-3 py-2 text-light-text focus:ring-2 focus:ring-highlight focus:outline-none"
          >
            {availableMonths.map(month => (
              <option key={month} value={month}>{month}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-4">
            <label htmlFor="exchange-rate" className="font-semibold">CHF to EUR Rate:</label>
            <input 
                type="number"
                id="exchange-rate"
                value={exchangeRate}
                onChange={(e) => setExchangeRate(parseFloat(e.target.value) || 0)}
                className="bg-primary border border-accent rounded-md px-3 py-2 w-28 text-light-text focus:ring-2 focus:ring-highlight focus:outline-none"
                step="0.01"
            />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <PieChartCard title="EUR Transactions" currencySymbol="€" incomeData={data.eur.income} expenseData={data.eur.expense} allCategories={allCategories} />
        <PieChartCard title="CHF Transactions" currencySymbol="CHF" incomeData={data.chf.income} expenseData={data.chf.expense} allCategories={allCategories} />
        <PieChartCard 
            title="Combined Transactions" 
            currencySymbol="€" 
            incomeData={data.combinedEUR.income} 
            expenseData={data.combinedEUR.expense} 
            allCategories={allCategories} 
            isCombined
        />
      </div>

      <div className="space-y-8">
        <TransactionsTable title="Monthly Transactions by Category" transactions={filteredTransactions} groupBy="category" />
        <TransactionsTable title="All Monthly Transactions" transactions={filteredTransactions} />
      </div>

    </div>
  );
};

export default MonthlyOverview;