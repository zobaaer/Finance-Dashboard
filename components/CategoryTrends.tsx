
import React, { useState, useMemo, useEffect } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { MonthlyCategoryTrend } from '../types';
import { getCategoryColor } from '../constants';

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-secondary/80 backdrop-blur-sm p-3 border border-accent rounded-lg shadow-lg">
        <p className="font-bold text-light-text">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }}>
            {`${p.name}: ${p.value.toLocaleString('en-US', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

interface TrendChartProps {
    title: string;
    data: MonthlyCategoryTrend[];
    categories: string[];
}

const TrendChart: React.FC<TrendChartProps> = ({ title, data, categories }) => {
    const [visibleKeys, setVisibleKeys] = useState<{ [key: string]: boolean }>({});

    useEffect(() => {
        if (categories.length > 0) {
            const initialVisibility = categories.reduce((acc, key) => {
                acc[key] = true;
                return acc;
            }, {} as { [key: string]: boolean });
            setVisibleKeys(initialVisibility);
        }
    }, [categories]);

    const handleToggle = (key: string) => {
        setVisibleKeys(prev => ({ ...prev, [key]: !prev[key] }));
    };

    if (data.length === 0) {
        return <p className="text-dark-text text-center py-4">No data available for this period.</p>
    }

    return (
        <div className="bg-secondary p-4 sm:p-6 rounded-xl shadow-2xl space-y-6">
            <h2 className="text-xl font-bold text-white">{title}</h2>
            <div className="flex flex-wrap justify-center gap-2">
                {categories.map(key => {
                    const isVisible = visibleKeys[key];
                    const color = getCategoryColor(key, categories);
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
                    <LineChart data={data} margin={{ top: 5, right: 20, left: 30, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#333333" />
                        <XAxis dataKey="date" stroke="#AAAAAA" tick={{ fontSize: 12 }} />
                        <YAxis stroke="#AAAAAA" tick={{ fontSize: 12 }} tickFormatter={(value) => new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(value as number)} />
                        <Tooltip content={<CustomTooltip />} />
                        {categories.filter(key => visibleKeys[key]).map(key => (
                            <Line
                                key={key}
                                type="monotone"
                                dataKey={key}
                                stroke={getCategoryColor(key, categories)}
                                strokeWidth={2}
                                dot={false}
                                name={key}
                            />
                        ))}
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};


interface CategoryTrendsProps {
    categoryTrends: (exchangeRate: number) => {
        incomeData: MonthlyCategoryTrend[];
        expenseData: MonthlyCategoryTrend[];
        incomeCategories: string[];
        expenseCategories: string[];
    };
}

const CategoryTrends: React.FC<CategoryTrendsProps> = ({ categoryTrends }) => {
    const [exchangeRate, setExchangeRate] = useState<number>(0.95);

    const { incomeData, expenseData, incomeCategories, expenseCategories } = useMemo(() => {
        return categoryTrends(exchangeRate);
    }, [exchangeRate, categoryTrends]);

    return (
        <div className="space-y-8">
             <div className="flex flex-wrap items-center justify-center gap-4 bg-secondary p-4 rounded-xl shadow-lg">
                <div className="flex items-center gap-4">
                    <label htmlFor="exchange-rate-trends" className="font-semibold">CHF to EUR Rate:</label>
                    <input 
                        type="number"
                        id="exchange-rate-trends"
                        value={exchangeRate}
                        onChange={(e) => setExchangeRate(parseFloat(e.target.value) || 0)}
                        className="bg-primary border border-accent rounded-md px-3 py-2 w-28 text-light-text focus:ring-2 focus:ring-highlight focus:outline-none"
                        step="0.01"
                    />
                </div>
                 <p className="text-xs text-center text-dark-text">All values converted to EUR for trend analysis</p>
            </div>

            <TrendChart title="Income Trends by Category" data={incomeData} categories={incomeCategories} />
            <TrendChart title="Expense Trends by Category" data={expenseData} categories={expenseCategories} />
        </div>
    )
};

export default CategoryTrends;
