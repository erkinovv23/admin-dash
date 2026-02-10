export enum UserRole {
  ADMIN = 'ADMIN',
  SALES_MANAGER = 'SALES_MANAGER',
}

export type Language = 'UZ' | 'RU';

export interface WorkingDaysConfig {
  type: 'STANDARD' | 'CUSTOM';
  customDays: number[]; // 0 = Sunday, 1 = Monday, ... 6 = Saturday
}

export interface User {
  id: string;
  name: string;
  phone: string;
  password?: string; // Added for manager login
  role: UserRole;
  avatarUrl: string;
  monthlyGoal: number;
  isManualGoal: boolean;
  workingDaysConfig: WorkingDaysConfig;
}

export interface AdminConfig {
  totalMonthlyGoal: number;
  standardWorkingDays: number[]; // Array of day indices (0-6) that are working days by default
  companyName: string;
  logoUrl?: string;
}

// Unified Deal type replacing SalesRecord and LeadRecord
export interface Deal {
  id: string;
  userId: string;
  customerName: string;
  customerPhone: string; // Added phone number
  amount: number;
  date: string; // ISO String
  status: 'WON' | 'LEAD' | 'LOST'; // WON counts as Sale, LEAD counts as Lead
}

export interface DashboardMetrics {
  totalIncome: number;
  totalSalesCount: number;
  totalLeads: number;
  conversionRate: number;

  // Goals
  monthlyGoal: number;
  weeklyGoal: number;
  dailyGoal: number;

  // Monthly Data
  currentMonthlyIncome: number;
  monthlySalesCount: number;
  monthlyLeadsCount: number;
  monthlyConversionRate: number;

  // Weekly Data
  currentWeeklyIncome: number;
  weeklySalesCount: number;
  weeklyLeadsCount: number;
  weeklyConversionRate: number;

  // Daily Data
  currentDailyIncome: number;
  dailySalesCount: number;
  dailyLeadsCount: number;
  dailyConversionRate: number;

  // Remaining Calculations
  remainingMonthlyAmount: number;
  remainingMonthlyPercent: number;
  remainingWeeklyTarget: number;
  remainingDailyTarget: number;
}

export type TimeRange = 'MONTH' | 'WEEK' | 'DAY';