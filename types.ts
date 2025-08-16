
export interface Transaction {
  date: Date;
  bank: string;
  description: string;
  debitEUR: number;
  creditEUR: number;
  balanceEUR: number | null;
  debitCHF: number;
  creditCHF: number;
  balanceCHF: number | null;
  category: string;
}

export interface DailyBalance {
  date: string;
  [key: string]: string | number;
}

export interface CategoryData {
  name: string;
  value: number;
}

export interface MonthlySummary {
  eur: { income: CategoryData[]; expense: CategoryData[] };
  chf: { income: CategoryData[]; expense: CategoryData[] };
  combinedEUR: { income: CategoryData[]; expense: CategoryData[] };
}

export interface MonthlyCategoryTrend {
    date: string;
    [category: string]: number | string;
}
