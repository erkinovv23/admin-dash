import React, { useMemo } from 'react';
import { User, Deal, DashboardMetrics, TimeRange, Language } from '../types';
import { calculateMetrics } from '../utils/analytics';
import { ManagerListRow } from './ManagerListRow';
import { MetricCard } from './MetricCard';
import { Target, Users, TrendingUp } from 'lucide-react';
import { t, formatCurrency } from '../utils/translations';

interface Props {
  users: User[];
  deals: Deal[];
  timeRange: TimeRange;
  standardWorkingDays: number[];
  lang: Language;
}

export const OfficeDashboard: React.FC<Props> = ({ users, deals, timeRange, standardWorkingDays, lang }) => {
  // 1. Filter only Sales Managers
  const managers = users.filter(u => u.role === 'SALES_MANAGER');

  // 2. Calculate metrics for each manager
  const managerMetrics = useMemo(() => {
    return managers.map(manager => {
      return {
        manager,
        metrics: calculateMetrics(manager, deals, standardWorkingDays)
      };
    });
  }, [managers, deals, standardWorkingDays]);

  // Helper to extract relevant data based on time range for SORTING purposes
  const getSortValue = (m: DashboardMetrics) => {
    switch(timeRange) {
      case 'WEEK': return m.currentWeeklyIncome;
      case 'DAY': return m.currentDailyIncome;
      default: return m.currentMonthlyIncome;
    }
  };

  // 3. Sort by Income of CURRENT RANGE (Highest First)
  const sortedManagers = [...managerMetrics].sort((a, b) => {
    return getSortValue(b.metrics) - getSortValue(a.metrics);
  });

  // 4. Calculate Team Totals for CURRENT RANGE
  const teamTotals = useMemo(() => {
    // Helper to get totals based on time range
    const getTotals = (m: DashboardMetrics) => {
        switch(timeRange) {
            case 'WEEK': return { i: m.currentWeeklyIncome, g: m.weeklyGoal, s: m.weeklySalesCount, l: m.weeklyLeadsCount };
            case 'DAY': return { i: m.currentDailyIncome, g: m.dailyGoal, s: m.dailySalesCount, l: m.dailyLeadsCount };
            default: return { i: m.currentMonthlyIncome, g: m.monthlyGoal, s: m.monthlySalesCount, l: m.monthlyLeadsCount };
        }
    };

    return managerMetrics.reduce((acc, curr) => {
      const t = getTotals(curr.metrics);
      return {
        income: acc.income + t.i,
        goal: acc.goal + t.g,
        sales: acc.sales + t.s,
        leads: acc.leads + t.l
      };
    }, { income: 0, goal: 0, sales: 0, leads: 0 });
  }, [managerMetrics, timeRange]);

  const teamConversion = teamTotals.leads > 0 ? (teamTotals.sales / teamTotals.leads) * 100 : 0;
  const teamProgress = teamTotals.goal > 0 ? (teamTotals.income / teamTotals.goal) * 100 : 0;

  const getTitle = () => {
    if (timeRange === 'WEEK') return t('weekly', lang);
    if (timeRange === 'DAY') return t('daily', lang);
    return t('monthly', lang);
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Team Overview Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Main Team Goal Card - Featured */}
        <div className="md:col-span-2 lg:col-span-2 bg-gradient-to-br from-indigo-900 to-slate-900 rounded-xl p-6 border border-indigo-500/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl"></div>
          
          <h2 className="text-indigo-200 text-sm font-medium uppercase tracking-wider mb-2">{t('officeTotalRevenue', lang)} ({getTitle()})</h2>
          <div className="flex items-baseline gap-3 mb-4">
            <span className="text-4xl md:text-5xl font-bold text-white">{formatCurrency(teamTotals.income)}</span>
            <span className="text-slate-400">{t('goal', lang)}: {formatCurrency(teamTotals.goal)}</span>
          </div>

          {/* Progress Bar */}
          <div className="relative pt-1">
            <div className="overflow-hidden h-4 mb-2 text-xs flex rounded-full bg-slate-800 border border-slate-700">
              <div 
                style={{ width: `${Math.min(teamProgress, 100)}%` }} 
                className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${
                    teamProgress >= 100 ? 'bg-emerald-500' : 'bg-indigo-500'
                } transition-all duration-1000`}
              ></div>
            </div>
            <div className="flex justify-between text-xs font-medium">
              <span className="text-indigo-300">{teamProgress.toFixed(1)}% {t('completed', lang)}</span>
              <span className="text-slate-400">{formatCurrency(Math.max(0, teamTotals.goal - teamTotals.income))} {t('remaining', lang)}</span>
            </div>
          </div>
        </div>

        {/* Secondary Stats */}
        <MetricCard 
          title={`${getTitle()} ${t('leads', lang)}`}
          value={teamTotals.leads.toString()} 
          subValue={t('totalReceived', lang)}
          icon={<Users className="w-5 h-5" />}
        />
        <MetricCard 
          title={`${getTitle()} ${t('deals', lang)}`}
          value={teamTotals.sales.toString()} 
          subValue={t('closedWon', lang)}
          icon={<Target className="w-5 h-5" />}
        />
        <MetricCard 
          title={`${getTitle()} ${t('conversion', lang)}`}
          value={`${teamConversion.toFixed(1)}%`}
          subValue={t('teamAverage', lang)}
          icon={<TrendingUp className="w-5 h-5" />}
          color="success"
        />
      </div>

      {/* Leaderboard / List Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            {t('managerLeaderboard', lang)} ({getTitle()})
          </h2>
          <span className="text-xs text-slate-400">{t('sortedByRevenue', lang)}</span>
        </div>

        <div className="flex flex-col gap-2">
          {sortedManagers.map((item, index) => (
            <ManagerListRow 
              key={item.manager.id}
              user={item.manager}
              metrics={item.metrics}
              rank={index + 1}
              lang={lang}
            />
          ))}
        </div>
      </div>
    </div>
  );
};