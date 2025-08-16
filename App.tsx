
import React, { useState, useCallback } from 'react';
import Papa from 'papaparse';
import { parse } from 'date-fns';
import { Transaction } from './types';
import Header from './components/Header';
import FileUpload from './components/FileUpload';
import BalanceChart from './components/BalanceChart';
import MonthlyOverview from './components/MonthlyOverview';
import CategoryTrends from './components/CategoryTrends';
import { useDataProcessing } from './hooks/useDataProcessing';
import { LoaderIcon } from './components/Icons';

type DashboardView = 'balance' | 'monthly' | 'trends';

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [view, setView] = useState<DashboardView>('balance');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const { balanceData, monthlyData, availableMonths, categoryTrends } = useDataProcessing(transactions);
  
  const handleFileParse = useCallback((file: File) => {
    setLoading(true);
    setError(null);
    setTransactions([]);

    const parseNumber = (value: string | undefined): number => {
        if (!value) return 0;
        return parseFloat(value.replace(',', '.'));
    };

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      worker: true,
      complete: (results) => {
        try {
          const parsedData = results.data
            .map((row: any) => {
                const date = parse(row.Date, 'dd/MM/yyyy H:mm', new Date());
                if (isNaN(date.getTime()) || !row.Bank) return null;

                return {
                    date: date,
                    bank: row.Bank,
                    description: row.Description,
                    debitEUR: parseNumber(row['Debit EUR']),
                    creditEUR: parseNumber(row['Credit EUR']),
                    balanceEUR: row['Balance EUR'] ? parseNumber(row['Balance EUR']) : null,
                    debitCHF: parseNumber(row['Debit CHF']),
                    creditCHF: parseNumber(row['Credit CHF']),
                    balanceCHF: row['Balance CHF'] ? parseNumber(row['Balance CHF']) : null,
                    category: row.Category || 'Uncategorized',
                };
            })
            .filter((item): item is Transaction => item !== null && !isNaN(item.date.getTime()))
            .sort((a, b) => a.date.getTime() - b.date.getTime());

          if(parsedData.length === 0) {
            throw new Error("No valid data found in CSV. Check file format, column headers (including 'Bank'), and date format ('dd/MM/yyyy H:mm').");
          }
            
          setTransactions(parsedData);
        } catch (e) {
          setError(e instanceof Error ? e.message : "An unknown error occurred during parsing.");
          setTransactions([]);
        } finally {
          setLoading(false);
        }
      },
      error: (err: any) => {
        setError(err.message);
        setLoading(false);
      }
    });
  }, []);

  const renderView = () => {
    switch(view) {
        case 'balance':
            return <BalanceChart data={balanceData} />;
        case 'monthly':
            return <MonthlyOverview 
                allTransactions={transactions}
                monthlyData={monthlyData} 
                availableMonths={availableMonths} 
              />;
        case 'trends':
            return <CategoryTrends categoryTrends={categoryTrends} />;
        default:
            return <BalanceChart data={balanceData} />;
    }
  }

  return (
    <div className="min-h-screen bg-primary font-sans">
      <Header currentView={view} setView={setView} hasData={transactions.length > 0} />
      <main className="p-4 sm:p-6 lg:p-8">
        {transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)]">
            <FileUpload onFileParse={handleFileParse} />
            {loading && (
              <div className="mt-8 flex items-center text-light-text">
                <LoaderIcon className="animate-spin mr-3" />
                Processing your data...
              </div>
            )}
            {error && <p className="mt-4 text-red-400 bg-red-900/50 p-3 rounded-lg">{error}</p>}
             {!loading && !error && (
                <div className="mt-8 text-center text-dark-text max-w-md">
                    <p className="text-lg mb-2">Welcome to your Finance Dashboard!</p>
                    <p>Upload your CSV file to begin. Ensure it has the columns: Date, Bank, Description, Debit EUR, Credit EUR, Balance EUR, Debit CHF, Credit CHF, Balance CHF, Category.</p>
                </div>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {renderView()}
             <div className="pt-4 border-t border-gray-700/50">
                <FileUpload onFileParse={handleFileParse} small/>
             </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
