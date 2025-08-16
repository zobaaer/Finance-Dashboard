import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { CategoryData } from '../types';
import { getCategoryColor } from '../constants';

interface PieChartCardProps {
  title: string;
  currencySymbol: string;
  incomeData: CategoryData[];
  expenseData: CategoryData[];
  allCategories: string[];
  isCombined?: boolean;
}

const CustomTooltipContent: React.FC<any> = ({ active, payload, currencySymbol }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    const total = data.payload.total;
    const percentage = total > 0 ? (data.value / total * 100).toFixed(1) : 0;
    return (
      <div className="bg-secondary/80 backdrop-blur-sm p-3 border border-accent rounded-lg shadow-lg text-sm">
        <p className="font-bold text-light-text">{data.name}</p>
        <p style={{ color: data.fill }}>
          {`${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(data.value)} ${currencySymbol} (${percentage}%)`}
        </p>
      </div>
    );
  }
  return null;
};

const DonutChart: React.FC<{ data: CategoryData[], title: string, currencySymbol: string, allCategories: string[] }> = ({ data, title, currencySymbol, allCategories }) => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    const chartData = data.map(item => ({...item, total}));

    return (
        <div className="flex flex-col items-center w-1/2">
            <h4 className="font-semibold text-center text-lg mb-1">{title}</h4>
            <p className={`font-bold text-xl text-center mb-2 ${title === "Income" ? 'text-highlight' : 'text-highlight-pink'}`}>
                {`${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(total)} ${currencySymbol}`}
            </p>
            <div className="w-full h-40">
                {data.length > 0 ? (
                    <ResponsiveContainer>
                        <PieChart>
                            <Pie
                                data={chartData}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                innerRadius="60%"
                                outerRadius="80%"
                                paddingAngle={5}
                                cornerRadius={5}
                            >
                                {chartData.map((entry) => (
                                    <Cell key={`cell-${entry.name}`} fill={getCategoryColor(entry.name, allCategories)} />
                                ))}
                            </Pie>
                            <Tooltip content={<CustomTooltipContent currencySymbol={currencySymbol} />} />
                        </PieChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex items-center justify-center h-full text-dark-text">No {title.toLowerCase()} data</div>
                )}
            </div>
            <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-dark-text mt-4 px-2 w-full">
                {data.map((entry) => (
                    <li key={`item-${entry.name}`} className="flex items-center" title={`${entry.name}: ${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(entry.value)} ${currencySymbol}`}>
                        <span className="w-2.5 h-2.5 mr-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: getCategoryColor(entry.name, allCategories) }}></span>
                        <span className="truncate">{entry.name}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

const PieChartCard: React.FC<PieChartCardProps> = ({ title, currencySymbol, incomeData, expenseData, allCategories, isCombined }) => {
  return (
    <div className="bg-secondary p-4 rounded-xl shadow-2xl flex flex-col">
      <h3 className="text-xl font-bold text-center mb-4 text-white">{title}</h3>
      {isCombined && <p className="text-xs text-center -mt-3 mb-4 text-dark-text">All values converted to EUR</p>}
      <div className="flex flex-row justify-around flex-grow">
        <DonutChart data={incomeData} title="Income" currencySymbol={currencySymbol} allCategories={allCategories} />
        <DonutChart data={expenseData} title="Expenses" currencySymbol={currencySymbol} allCategories={allCategories}/>
      </div>
    </div>
  );
};

export default PieChartCard;