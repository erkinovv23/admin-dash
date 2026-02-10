import { Deal, User, DashboardMetrics } from '../types';

export const isSameDay = (d1: Date, d2: Date) => {
  return d1.getFullYear() === d2.getFullYear() &&
         d1.getMonth() === d2.getMonth() &&
         d1.getDate() === d2.getDate();
};

export const isSameMonth = (d1: Date, d2: Date) => {
  return d1.getFullYear() === d2.getFullYear() &&
         d1.getMonth() === d2.getMonth();
};

export const isSameWeek = (date: Date, now: Date) => {
  // Adjust to local Monday
  const d = new Date(date);
  const n = new Date(now);
  
  // Get Monday of current week
  const curr = new Date(now); 
  const currentDay = curr.getDay();
  // If Sunday (0), treat as end of week, so go back 6 days. If Mon (1), go back 0.
  const diff = curr.getDate() - currentDay + (currentDay === 0 ? -6 : 1);
  const monday = new Date(curr.setDate(diff));
  monday.setHours(0,0,0,0);
  
  const dTime = new Date(d);
  dTime.setHours(0,0,0,0);
  
  return dTime >= monday && dTime <= now;
};

// Check if a specific date is a working day for a user
const isWorkingDay = (date: Date, user: User, standardWorkingDays: number[]): boolean => {
  const dayOfWeek = date.getDay(); // 0 = Sunday, 1 = Mon...
  
  if (user.workingDaysConfig.type === 'CUSTOM') {
    return user.workingDaysConfig.customDays.includes(dayOfWeek);
  }
  
  // STANDARD Mode: check against the global standard array
  return standardWorkingDays.includes(dayOfWeek);
};

export const getRemainingWorkingDays = (user: User, standardWorkingDays: number[] = [1,2,3,4,5,6]): number => {
  const today = new Date();
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  let count = 0;
  let current = new Date(today);

  while (current <= endOfMonth) {
    if (isWorkingDay(current, user, standardWorkingDays)) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }
  return count > 0 ? count : 1;
};

export const getTotalWorkingDaysInMonth = (user: User, standardWorkingDays: number[] = [1,2,3,4,5,6]): number => {
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  let count = 0;
  let current = new Date(startOfMonth);

  while (current <= endOfMonth) {
    if (isWorkingDay(current, user, standardWorkingDays)) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }
  return count;
};

export const calculateMetrics = (
  user: User, 
  deals: Deal[], 
  standardWorkingDays: number[] = [1,2,3,4,5,6]
): DashboardMetrics => {
  const now = new Date();
  
  // Helpers
  const _isSameMonth = (dateStr: string) => isSameMonth(new Date(dateStr), now);
  const _isSameDay = (dateStr: string) => isSameDay(new Date(dateStr), now);
  const _isSameWeek = (dateStr: string) => isSameWeek(new Date(dateStr), now);

  const userDeals = deals.filter(d => d.userId === user.id);
  const userSales = userDeals.filter(d => d.status === 'WON');
  
  // A "Lead" in the metrics generally means total opportunities created
  // So we count ALL deals (WON + LEAD + LOST) as leads, or just LEAD+WON. 
  // Usually Total Leads = All entries.
  const userLeads = userDeals; 

  // --- Monthly ---
  const currentMonthlyIncome = userSales
    .filter(s => _isSameMonth(s.date))
    .reduce((acc, curr) => acc + curr.amount, 0);
  const monthlySalesCount = userSales.filter(s => _isSameMonth(s.date)).length;
  const monthlyLeadsCount = userLeads.filter(l => _isSameMonth(l.date)).length;
  const monthlyConversionRate = monthlyLeadsCount > 0 ? (monthlySalesCount / monthlyLeadsCount) * 100 : 0;

  // --- Weekly ---
  const currentWeeklyIncome = userSales
    .filter(s => _isSameWeek(s.date))
    .reduce((acc, curr) => acc + curr.amount, 0);
  const weeklySalesCount = userSales.filter(s => _isSameWeek(s.date)).length;
  const weeklyLeadsCount = userLeads.filter(l => _isSameWeek(l.date)).length;
  const weeklyConversionRate = weeklyLeadsCount > 0 ? (weeklySalesCount / weeklyLeadsCount) * 100 : 0;

  // --- Daily ---
  const currentDailyIncome = userSales
    .filter(s => _isSameDay(s.date))
    .reduce((acc, curr) => acc + curr.amount, 0);
  const dailySalesCount = userSales.filter(s => _isSameDay(s.date)).length;
  const dailyLeadsCount = userLeads.filter(l => _isSameDay(l.date)).length;
  const dailyConversionRate = dailyLeadsCount > 0 ? (dailySalesCount / dailyLeadsCount) * 100 : 0;

  // --- Goals ---
  const totalWorkingDays = getTotalWorkingDaysInMonth(user, standardWorkingDays);
  const dailyGoal = totalWorkingDays > 0 ? user.monthlyGoal / totalWorkingDays : 0;
  
  // Weekly Goal: Monthly / 4.33
  const weeklyGoal = user.monthlyGoal / 4.33;

  // --- Remaining ---
  const remainingMonthlyAmount = Math.max(0, user.monthlyGoal - currentMonthlyIncome);
  const remainingMonthlyPercent = user.monthlyGoal > 0 
    ? 100 - ((currentMonthlyIncome / user.monthlyGoal) * 100)
    : 0;

  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = daysInMonth - now.getDate();
  const weeksLeft = Math.ceil((daysLeft + 1) / 7);
  const remainingWeeklyTarget = weeksLeft > 0 ? remainingMonthlyAmount / weeksLeft : remainingMonthlyAmount;

  const remainingWorkingDays = getRemainingWorkingDays(user, standardWorkingDays);
  const remainingDailyTarget = remainingMonthlyAmount / remainingWorkingDays;

  return {
    totalIncome: currentMonthlyIncome, // Legacy map
    totalSalesCount: monthlySalesCount, // Legacy map
    totalLeads: monthlyLeadsCount, // Legacy map
    conversionRate: monthlyConversionRate, // Legacy map
    
    monthlyGoal: user.monthlyGoal,
    weeklyGoal,
    dailyGoal,
    
    currentMonthlyIncome,
    monthlySalesCount,
    monthlyLeadsCount,
    monthlyConversionRate,

    currentWeeklyIncome,
    weeklySalesCount,
    weeklyLeadsCount,
    weeklyConversionRate,

    currentDailyIncome,
    dailySalesCount,
    dailyLeadsCount,
    dailyConversionRate,
    
    remainingMonthlyAmount,
    remainingMonthlyPercent,
    remainingWeeklyTarget,
    remainingDailyTarget
  };
};