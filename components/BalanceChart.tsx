import React, { useMemo, useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { DailyBalance } from '../types';
import { CATEGORY_COLORS } from '../constants';

const BalanceSummaryCard: React.FC<{ title: string; value: number; currency: 'EUR' | 'CHF' }> = ({ title, value, currency }) => (
    <div className="bg-secondary p-4 rounded-lg flex items-center space-x-4">
        <div className="text-highlight bg-primary h-14 w-14 flex items-center justify-center rounded-full font-bold text-lg">
            {currency}
        </div>
        <div>
            <p className="text-dark-text text-sm">{title}</p>
            <p className="text-light-text text-2xl font-bold">
                {value.toLocaleString('en-US', { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
        </div>
    </div>
);

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-secondary/80 backdrop-blur-sm p-3 border border-accent rounded-lg shadow-lg">
        <p className="font-bold text-light-text">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }}>
            {`${p.name}: ${p.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const getBankColor = (bankName: string, allBanks: string[]): string => {
    const index = allBanks.indexOf(bankName);
    return CATEGORY_COLORS[index % CATEGORY_COLORS.length];
};

interface BalanceChartProps {
  data: DailyBalance[];
}

const BalanceChart: React.FC<BalanceChartProps> = ({ data }) => {
    const [visibleKeys, setVisibleKeys] = useState<{ [key: string]: boolean }>({});

    const { balanceKeys, latestBalances, allBanks } = useMemo(() => {
        if (!data || data.length === 0) {
            return { balanceKeys: [], latestBalances: { totalEUR: 0, totalCHF: 0 }, allBanks: [] };
        }
        
        const lastEntry = data[data.length - 1];
        const keys = Object.keys(lastEntry).filter(k => k !== 'date');
        
        const totalKeys = keys.filter(k => k.startsWith('Total')).sort();
        const bankKeys = keys.filter(k => !k.startsWith('Total')).sort();
        const sortedKeys = [...totalKeys, ...bankKeys];

        const banks = Array.from(new Set(bankKeys.map(k => k.split(' ')[0])));

        const totals = {
            totalEUR: (lastEntry['Total EUR'] as number) || 0,
            totalCHF: (lastEntry['Total CHF'] as number) || 0,
        };

        return { balanceKeys: sortedKeys, latestBalances: totals, allBanks: banks };
    }, [data]);

    useEffect(() => {
        if (balanceKeys.length > 0) {
            const initialVisibility = balanceKeys.reduce((acc, key) => {
                acc[key] = true;
                return acc;
            }, {} as { [key: string]: boolean });
            setVisibleKeys(initialVisibility);
        }
    }, [balanceKeys]);
    
    const handleToggle = (key: string) => {
        setVisibleKeys(prev => ({ ...prev, [key]: !prev[key] }));
    };
    
  if (data.length === 0) {
    return (
        <div className="bg-secondary p-4 sm:p-6 rounded-xl shadow-2xl text-center">
            <h2 className="text-xl font-bold mb-6 text-white">Balance Evolution</h2>
            <p className="text-dark-text">Not enough data to display chart.</p>
        </div>
    );
  }
  
  return (
    <div className="bg-secondary p-4 sm:p-6 rounded-xl shadow-2xl space-y-8">
      <div>
            <h2 className="text-xl font-bold mb-4 text-white">Financial Snapshot</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <BalanceSummaryCard title="Latest Total EUR Balance" value={latestBalances.totalEUR} currency="EUR" />
                <BalanceSummaryCard title="Latest Total CHF Balance" value={latestBalances.totalCHF} currency="CHF" />
            </div>
        </div>
      <div>
        <h2 className="text-xl font-bold mb-6 text-white">Balance Evolution</h2>
        
        <div className="flex flex-wrap justify-center gap-2 mb-4">
            {balanceKeys.map(key => {
                const isVisible = visibleKeys[key];
                const isTotal = key.startsWith('Total');
                const bankName = key.split(' ')[0];
                const color = isTotal ? (key.endsWith('EUR') ? '#1E90FF' : '#FF0099') : getBankColor(bankName, allBanks);

                return (
                    <button
                        key={key}
                        onClick={() => handleToggle(key)}
                        className={`px-3 py-1 text-xs font-semibold rounded-full border-2 transition-all duration-200 ${
                            isVisible ? 'text-primary' : 'text-light-text bg-transparent'
                        }`}
                        style={{
                            borderColor: color,
                            backgroundColor: isVisible ? color : 'transparent',
                            opacity: isVisible ? 1 : 0.6,
                        }}
                    >
                        {key}
                    </button>
                );
            })}
        </div>
        
        <div style={{ width: '100%', height: 400 }}>
            <ResponsiveContainer>
            <LineChart
                data={data}
                margin={{ top: 5, right: 20, left: 30, bottom: 5 }}
            >
                <CartesianGrid strokeDasharray="3 3" stroke="#333333" />
                <XAxis dataKey="date" stroke="#AAAAAA" tick={{ fontSize: 12 }} />
                <YAxis stroke="#AAAAAA" tick={{ fontSize: 12 }} tickFormatter={(value) => new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(value as number)} />
                <Tooltip content={<CustomTooltip />} />
                {balanceKeys.filter(key => visibleKeys[key]).map(key => {
                    const isTotal = key.startsWith('Total');
                    const bankName = key.split(' ')[0];
                    const color = isTotal ? (key.endsWith('EUR') ? '#1E90FF' : '#FF0099') : getBankColor(bankName, allBanks);
                    const isCHF = key.endsWith('CHF');

                    return (
                        <Line
                        key={key}
                        type="monotone"
                        dataKey={key}
                        stroke={color}
                        strokeWidth={isTotal ? 3 : 2}
                        dot={false}
                        name={key}
                        strokeDasharray={isCHF ? "5 5" : "0"}
                        />
                    );
                })}
            </LineChart>
            </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default BalanceChart;