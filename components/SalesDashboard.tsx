import React, { useMemo } from 'react';
import { User, Deal } from '../types';
import { calculateMetrics } from '../utils/analytics';
import { MetricCard } from './MetricCard';
import { GoalProgress } from './GoalProgress';
import { BarChart, DollarSign, Target, TrendingUp, Users } from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

interface Props {
  user: User;
  deals: Deal[];
}

export const SalesDashboard: React.FC<Props> = ({ user, deals }) => {
  const metrics = useMemo(() => calculateMetrics(user, deals), [user, deals]);

  // Prepare chart data (Last 7 days income)
  const chartData = useMemo(() => {
    const data = [];
    const today = new Date();
    for(let i=6; i>=0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dailyTotal = deals
        .filter(s => s.userId === user.id && s.date.startsWith(dateStr) && s.status === 'WON')
        .reduce((sum, item) => sum + item.amount, 0);
      
      data.push({
        name: d.toLocaleDateString('en-US', { weekday: 'short' }),
        value: dailyTotal
      });
    }
    return data;
  }, [deals, user.id]);

  const currency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 mt-1">Welcome back, {user.name}. Here's your performance today.</p>
        </div>
        <div className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-700">
            <span className="text-sm text-slate-400">Monthly Goal: </span>
            <span className="text-white font-bold ml-2">{currency(user.monthlyGoal)}</span>
        </div>
      </div>

      {/* Top Row - KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          title="Total Income (Month)"
          value={currency(metrics.totalIncome)}
          subValue={`vs ${currency(metrics.monthlyGoal)} Goal`}
          trend={metrics.currentMonthlyIncome > metrics.monthlyGoal ? 'up' : 'neutral'}
          icon={<DollarSign className="w-5 h-5" />}
          color="primary"
        />
        <MetricCard 
          title="Conversion Rate"
          value={`${metrics.conversionRate.toFixed(1)}%`}
          subValue={`${metrics.totalSalesCount} Sales / ${metrics.totalLeads} Leads`}
          icon={<TrendingUp className="w-5 h-5" />}
          color="success"
        />
        <MetricCard 
          title="Sales Count"
          value={metrics.totalSalesCount.toString()}
          subValue="Closed Won Deals"
          icon={<Target className="w-5 h-5" />}
        />
        <MetricCard 
          title="Leads Generated"
          value={metrics.totalLeads.toString()}
          subValue="Total New Leads"
          icon={<Users className="w-5 h-5" />}
        />
      </div>

      {/* Middle Row - Goals & Progress (The PRD Logic) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Goal Progress Panel */}
        <div className="lg:col-span-2 bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-400" />
            Goal Progress Tracking
          </h2>
          
          <GoalProgress 
            label="Monthly Goal Progress" 
            current={metrics.currentMonthlyIncome} 
            target={metrics.monthlyGoal} 
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
            <GoalProgress 
              label="Weekly Goal Progress" 
              current={metrics.currentWeeklyIncome} 
              target={metrics.weeklyGoal} 
            />
            <GoalProgress 
              label="Daily Goal Progress" 
              current={metrics.currentDailyIncome} 
              target={metrics.dailyGoal} 
            />
          </div>
        </div>

        {/* "Remaining" Calculation Cards (PRD Section 7) */}
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 flex flex-col justify-between">
          <h2 className="text-lg font-semibold text-white mb-4">Required Pace</h2>
          <div className="space-y-4">
            <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700/50">
              <p className="text-xs text-slate-400 uppercase tracking-wide">To Hit Daily</p>
              <p className="text-xl font-bold text-indigo-400 mt-1">{currency(metrics.remainingDailyTarget)}</p>
              <p className="text-xs text-slate-500 mt-1">Needed today & every work day</p>
            </div>

            <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700/50">
              <p className="text-xs text-slate-400 uppercase tracking-wide">To Hit Weekly</p>
              <p className="text-xl font-bold text-amber-400 mt-1">{currency(metrics.remainingWeeklyTarget)}</p>
              <p className="text-xs text-slate-500 mt-1">Needed per remaining week</p>
            </div>
            
            <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700/50">
              <p className="text-xs text-slate-400 uppercase tracking-wide">Remaining Monthly</p>
              <div className="flex justify-between items-end">
                <p className="text-xl font-bold text-white mt-1">{currency(metrics.remainingMonthlyAmount)}</p>
                <p className="text-sm font-medium text-rose-400">{metrics.remainingMonthlyPercent.toFixed(1)}% Left</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row - Chart */}
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
          <BarChart className="w-5 h-5 text-indigo-400" />
          Income Trend (Last 7 Days)
        </h2>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="#94a3b8" 
                fontSize={12} 
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke="#94a3b8" 
                fontSize={12} 
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                itemStyle={{ color: '#818cf8' }}
                formatter={(value: number) => [currency(value), 'Income']}
              />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="#6366f1" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorIncome)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};