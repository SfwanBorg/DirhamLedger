export interface Transaction {
  id: string;
  date: string; // ISO 8601
  type: 'income' | 'expense';
  amount: number;
  currency: 'MAD';
  category?: string;
  description: string;
  source?: string;
  paymentMethod?: 'cash' | 'card';
  createdAt: string;
}

export interface EditOperation {
  type: 'edit';
  original_id: string;
  changes: Partial<Transaction>;
  reason?: string;
}

export interface DeleteOperation {
  type: 'delete';
  original_id: string;
  reason?: string;
}

export interface GenesisOperation {
  type: 'genesis';
  message: string;
}

export type LedgerData = Transaction | EditOperation | DeleteOperation | GenesisOperation;

export interface LedgerBlock {
  id: string;
  timestamp: string; // UTC ISO 8601
  data: LedgerData;
  prev_hash: string;
  hash: string;
  block_number: number;
}

export interface Balance {
  total: number;
  monthly_income: number;
  monthly_expenses: number;
  current_month: string;
}

export interface CategorySpending {
  category: string;
  amount: number;
  percentage: number;
  icon: string;
}

export interface ExportData {
  version: string;
  export_date: string;
  ledger: LedgerBlock[];
  metadata: {
    total_blocks: number;
    first_block_date: string;
    last_block_date: string;
    current_balance: number;
  };
}

export interface CrisisScenario {
  name: string;
  income_change: number; // percentage
  expense_change: number; // percentage
  duration_months: number;
}

// تحديث الفئات بأيقونات احترافية من Phosphor Icons
export const EXPENSE_CATEGORIES = [
  { name: 'فواكه', icon: 'Apple', color: '#ef4444' },
  { name: 'خضر', icon: 'Carrot', color: '#22c55e' },
  { name: 'لحم', icon: 'ForkKnife', color: '#dc2626' },
  { name: 'ملبس', icon: 'TShirt', color: '#2563eb' },
  { name: 'سكن', icon: 'House', color: '#16a34a' },
  { name: 'مواصلات', icon: 'Car', color: '#eab308' },
  { name: 'أدوات', icon: 'Wrench', color: '#9333ea' },
  { name: 'ترفيه', icon: 'GameController', color: '#06b6d4' },
  { name: 'صحة', icon: 'FirstAid', color: '#f97316' },
  { name: 'تعليم', icon: 'BookOpen', color: '#84cc16' },
  { name: 'أخرى', icon: 'Package', color: '#6b7280' },
] as const;

export const INCOME_SOURCES = [
  { name: 'الراتب الشهري', icon: 'Briefcase' },
  { name: 'عمل إضافي', icon: 'Clock' },
  { name: 'هدية', icon: 'Gift' },
  { name: 'استثمار', icon: 'ChartLineUp' },
  { name: 'أخرى', icon: 'Money' },
] as const;
