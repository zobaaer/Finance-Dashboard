import React, { useMemo } from 'react';
import { Transaction } from '../types';
import { format } from 'date-fns';

interface TransactionsTableProps {
  title: string;
  transactions: Transaction[];
  groupBy?: 'category';
}

const formatCurrency = (value: number, currency: 'EUR' | 'CHF') => {
    if (value === 0) return '-';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

const TransactionsTable: React.FC<TransactionsTableProps> = ({ title, transactions, groupBy }) => {

  const groupedTransactions = useMemo(() => {
    if (groupBy !== 'category') return null;
    const groups = new Map<string, Transaction[]>();
    transactions.forEach(tx => {
        const key = tx.category;
        if (!groups.has(key)) {
            groups.set(key, []);
        }
        groups.get(key)!.push(tx);
    });
    return Array.from(groups.entries());
  }, [transactions, groupBy]);

  const renderGroupedTable = () => (
    <>
      {groupedTransactions?.map(([category, txs]) => (
        <div key={category} className="mb-6">
            <h4 className="font-bold text-lg mb-2 text-highlight">{category}</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                  <thead>
                      <tr className="text-dark-text uppercase">
                          <th scope="col" className="px-4 py-2">Date</th>
                          <th scope="col" className="px-4 py-2">Bank</th>
                          <th scope="col" className="px-4 py-2">Description</th>
                          <th scope="col" className="px-4 py-2 text-right">Debit</th>
                          <th scope="col" className="px-4 py-2 text-right">Credit</th>
                      </tr>
                  </thead>
                  <tbody>
                      {txs.map((tx, index) => (
                          <tr key={index} className="border-b border-accent/50 hover:bg-accent/30">
                              <td className="px-4 py-2">{format(tx.date, 'MMM dd, yyyy')}</td>
                              <td className="px-4 py-2">{tx.bank}</td>
                              <td className="px-4 py-2">{tx.description}</td>
                              <td className="px-4 py-2 text-right text-highlight-pink">{tx.debitEUR > 0 ? formatCurrency(tx.debitEUR, 'EUR') : formatCurrency(tx.debitCHF, 'CHF')}</td>
                              <td className="px-4 py-2 text-right text-highlight">{tx.creditEUR > 0 ? formatCurrency(tx.creditEUR, 'EUR') : formatCurrency(tx.creditCHF, 'CHF')}</td>
                          </tr>
                      ))}
                  </tbody>
              </table>
            </div>
        </div>
      ))}
    </>
  );

  const renderFullTable = () => (
    <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
            <thead className="text-dark-text uppercase">
                <tr>
                    <th scope="col" className="px-4 py-2">Date</th>
                    <th scope="col" className="px-4 py-2">Bank</th>
                    <th scope="col" className="px-4 py-2">Description</th>
                    <th scope="col" className="px-4 py-2">Category</th>
                    <th scope="col" className="px-4 py-2 text-right">Debit EUR</th>
                    <th scope="col" className="px-4 py-2 text-right">Credit EUR</th>
                    <th scope="col" className="px-4 py-2 text-right">Debit CHF</th>
                    <th scope="col" className="px-4 py-2 text-right">Credit CHF</th>
                </tr>
            </thead>
            <tbody>
                {transactions.map((tx, index) => (
                    <tr key={index} className="border-b border-accent/50 hover:bg-accent/30">
                        <td className="px-4 py-2 whitespace-nowrap">{format(tx.date, 'MMM dd, yyyy')}</td>
                        <td className="px-4 py-2">{tx.bank}</td>
                        <td className="px-4 py-2">{tx.description}</td>
                        <td className="px-4 py-2">{tx.category}</td>
                        <td className="px-4 py-2 text-right text-highlight-pink">{formatCurrency(tx.debitEUR, 'EUR')}</td>
                        <td className="px-4 py-2 text-right text-highlight">{formatCurrency(tx.creditEUR, 'EUR')}</td>
                        <td className="px-4 py-2 text-right text-highlight-pink">{formatCurrency(tx.debitCHF, 'CHF')}</td>
                        <td className="px-4 py-2 text-right text-highlight">{formatCurrency(tx.creditCHF, 'CHF')}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
  );

  return (
    <div className="bg-secondary p-4 sm:p-6 rounded-xl shadow-2xl">
      <h3 className="text-xl font-bold mb-4 text-white">{title}</h3>
      {groupBy === 'category' ? renderGroupedTable() : renderFullTable()}
    </div>
  );
};

export default TransactionsTable;