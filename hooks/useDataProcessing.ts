
import { useMemo, useCallback } from 'react';
import { Transaction, DailyBalance, MonthlySummary, CategoryData, MonthlyCategoryTrend } from '../types';
import {
    format,
    startOfMonth,
    endOfMonth,
    eachDayOfInterval,
    isValid,
    eachMonthOfInterval
} from 'date-fns';

const aggregateByCategory = (transactions: Transaction[], valueField: 'credit' | 'debit', currency: 'EUR' | 'CHF'): CategoryData[] => {
    const key = `${valueField}${currency}` as keyof Transaction;
    const categoryMap = new Map<string, number>();
    transactions.forEach(t => {
        const value = t[key] as number;
        if (value > 0) {
            categoryMap.set(t.category, (categoryMap.get(t.category) || 0) + value);
        }
    });
    return Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value);
};

export const useDataProcessing = (transactions: Transaction[]) => {
    const balanceData = useMemo<DailyBalance[]>(() => {
        if (transactions.length === 0) return [];

        const sorted = [...transactions].sort((a, b) => a.date.getTime() - b.date.getTime());
        const firstDate = sorted[0].date;
        const lastDate = sorted[sorted.length - 1].date;

        if (!isValid(firstDate) || !isValid(lastDate)) return [];

        const bankCurrencies = new Map<string, Set<'EUR' | 'CHF'>>();
        sorted.forEach(tx => {
            if (!bankCurrencies.has(tx.bank)) {
                bankCurrencies.set(tx.bank, new Set());
            }
            if (tx.balanceEUR !== null) bankCurrencies.get(tx.bank)!.add('EUR');
            if (tx.balanceCHF !== null) bankCurrencies.get(tx.bank)!.add('CHF');
        });

        const dailyBalancesMap = new Map<string, { [key: string]: number }>();

        sorted.forEach(tx => {
            const dayStr = format(tx.date, 'yyyy-MM-dd');
            if (!dailyBalancesMap.has(dayStr)) dailyBalancesMap.set(dayStr, {});
            const dayBalances = dailyBalancesMap.get(dayStr)!;

            if (tx.balanceEUR !== null) dayBalances[`${tx.bank} EUR`] = tx.balanceEUR;
            if (tx.balanceCHF !== null) dayBalances[`${tx.bank} CHF`] = tx.balanceCHF;
        });
        
        const dateInterval = eachDayOfInterval({ start: firstDate, end: lastDate });
        const result: DailyBalance[] = [];
        
        let lastKnownBalances: { [key: string]: number } = {
            'Total EUR': 0,
            'Total CHF': 0,
        };
        bankCurrencies.forEach((currencies, bank) => {
            if (currencies.has('EUR')) lastKnownBalances[`${bank} EUR`] = 0;
            if (currencies.has('CHF')) lastKnownBalances[`${bank} CHF`] = 0;
        });

        dateInterval.forEach(day => {
            const dayStr = format(day, 'yyyy-MM-dd');
            const todaysBalances = dailyBalancesMap.get(dayStr);
            
            if (todaysBalances) {
                lastKnownBalances = { ...lastKnownBalances, ...todaysBalances };
            }

            // Recalculate totals for the day
            let totalEUR = 0;
            let totalCHF = 0;
            for (const key in lastKnownBalances) {
                if (key.endsWith(' EUR') && !key.startsWith('Total')) {
                    totalEUR += lastKnownBalances[key];
                } else if (key.endsWith(' CHF') && !key.startsWith('Total')) {
                    totalCHF += lastKnownBalances[key];
                }
            }
            lastKnownBalances['Total EUR'] = totalEUR;
            lastKnownBalances['Total CHF'] = totalCHF;

            result.push({
                date: dayStr,
                ...lastKnownBalances
            });
        });

        return result;

    }, [transactions]);

    const availableMonths = useMemo<string[]>(() => {
        if (transactions.length === 0) return [];
        const monthSet = new Set<string>();
        transactions.forEach(t => {
            monthSet.add(format(t.date, 'yyyy-MM'));
        });
        return Array.from(monthSet).sort().reverse();
    }, [transactions]);

    const monthlyData = useCallback((selectedMonth: string, exchangeRate: number): MonthlySummary | null => {
        if (!selectedMonth) return null;
        
        const monthStart = startOfMonth(new Date(selectedMonth));
        const monthEnd = endOfMonth(new Date(selectedMonth));

        const monthTransactions = transactions.filter(t => t.date >= monthStart && t.date <= monthEnd);

        const eurIncome = aggregateByCategory(monthTransactions, 'credit', 'EUR');
        const eurExpense = aggregateByCategory(monthTransactions, 'debit', 'EUR');
        const chfIncome = aggregateByCategory(monthTransactions, 'credit', 'CHF');
        const chfExpense = aggregateByCategory(monthTransactions, 'debit', 'CHF');

        const combinedMapIncome = new Map<string, number>();
        const combinedMapExpense = new Map<string, number>();

        monthTransactions.forEach(t => {
            const incomeValue = t.creditEUR + (t.creditCHF * exchangeRate);
            const expenseValue = t.debitEUR + (t.debitCHF * exchangeRate);
            if(incomeValue > 0) combinedMapIncome.set(t.category, (combinedMapIncome.get(t.category) || 0) + incomeValue);
            if(expenseValue > 0) combinedMapExpense.set(t.category, (combinedMapExpense.get(t.category) || 0) + expenseValue);
        });
        
        const combinedIncome = Array.from(combinedMapIncome.entries()).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value);
        const combinedExpense = Array.from(combinedMapExpense.entries()).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value);

        return {
            eur: { income: eurIncome, expense: eurExpense },
            chf: { income: chfIncome, expense: chfExpense },
            combinedEUR: { income: combinedIncome, expense: combinedExpense },
        };
    }, [transactions]);

    const categoryTrends = useCallback((exchangeRate: number) => {
        if (transactions.length === 0) return { incomeData: [], expenseData: [], incomeCategories: [], expenseCategories: [] };
    
        const incomeMap = new Map<string, { [category: string]: number }>();
        const expenseMap = new Map<string, { [category: string]: number }>();
        const incomeCategories = new Set<string>();
        const expenseCategories = new Set<string>();
    
        transactions.forEach(t => {
            const month = format(t.date, 'yyyy-MM');
            const incomeValue = t.creditEUR + (t.creditCHF * exchangeRate);
            const expenseValue = t.debitEUR + (t.debitCHF * exchangeRate);
    
            if (incomeValue > 0) {
                if (!incomeMap.has(month)) incomeMap.set(month, {});
                const monthData = incomeMap.get(month)!;
                monthData[t.category] = (monthData[t.category] || 0) + incomeValue;
                incomeCategories.add(t.category);
            }
            if (expenseValue > 0) {
                if (!expenseMap.has(month)) expenseMap.set(month, {});
                const monthData = expenseMap.get(month)!;
                monthData[t.category] = (monthData[t.category] || 0) + expenseValue;
                expenseCategories.add(t.category);
            }
        });

        const firstDate = transactions[0].date;
        const lastDate = transactions[transactions.length - 1].date;
        const monthInterval = eachMonthOfInterval({ start: firstDate, end: lastDate });

        const fillMissingMonths = (
            dataMap: Map<string, { [category: string]: number }>,
            allCategories: Set<string>
        ): MonthlyCategoryTrend[] => {
            return monthInterval.map(monthDate => {
                const monthStr = format(monthDate, 'yyyy-MM');
                const monthData = dataMap.get(monthStr) || {};
                const trendPoint: MonthlyCategoryTrend = { date: monthStr };
                allCategories.forEach(cat => {
                    trendPoint[cat] = monthData[cat] || 0;
                });
                return trendPoint;
            });
        };

        const incomeData = fillMissingMonths(incomeMap, incomeCategories);
        const expenseData = fillMissingMonths(expenseMap, expenseCategories);
    
        return { 
            incomeData, 
            expenseData, 
            incomeCategories: Array.from(incomeCategories).sort(),
            expenseCategories: Array.from(expenseCategories).sort()
        };
    }, [transactions]);

    return { balanceData, monthlyData, availableMonths, categoryTrends };
};