
import React from 'react';
import { ChartBarIcon, CalendarDaysIcon, TrendingUpIcon } from './Icons';

type DashboardView = 'balance' | 'monthly' | 'trends';

interface HeaderProps {
  currentView: DashboardView;
  setView: (view: DashboardView) => void;
  hasData: boolean;
}

const NavButton: React.FC<{
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
  disabled?: boolean;
}> = ({ label, icon, isActive, onClick, disabled }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
        ${
          isActive
            ? 'bg-highlight text-primary shadow-md'
            : 'text-light-text hover:bg-secondary/70'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
};

const Header: React.FC<HeaderProps> = ({ currentView, setView, hasData }) => {
  return (
    <header className="bg-secondary shadow-lg sticky top-0 z-10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-highlight" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <h1 className="text-xl font-bold text-white">Finance Dashboard</h1>
          </div>
          <nav className="flex items-center space-x-2 p-1 bg-primary rounded-xl">
            <NavButton
              label="Balance Overview"
              icon={<ChartBarIcon />}
              isActive={currentView === 'balance'}
              onClick={() => setView('balance')}
              disabled={!hasData}
            />
            <NavButton
              label="Monthly Analysis"
              icon={<CalendarDaysIcon />}
              isActive={currentView === 'monthly'}
              onClick={() => setView('monthly')}
              disabled={!hasData}
            />
            <NavButton
              label="Category Trends"
              icon={<TrendingUpIcon />}
              isActive={currentView === 'trends'}
              onClick={() => setView('trends')}
              disabled={!hasData}
            />
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
