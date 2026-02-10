import React from 'react';
import { User, TimeRange } from '../types';
import { GoalProgress } from './GoalProgress';
import { Trophy, AlertCircle } from 'lucide-react';

interface DisplayData {
  income: number;
  goal: number;
  sales: number;
  leads: number;
  conversion: number;
  label: string;
}

interface Props {
  user: User;
  data: DisplayData;
  rank: number;
  timeRange: TimeRange;
  remainingDailyPace: number; // passed separately as it's always relevant
}

export const ManagerSummaryCard: React.FC<Props> = ({ user, data, rank, timeRange, remainingDailyPace }) => {
  const currency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

  // Determine border color based on rank for top 3
  let rankBorder = 'border-slate-700';
  let rankBg = 'bg-slate-800';
  let rankIconColor = 'text-slate-600';

  if (rank === 1) {
    rankBorder = 'border-amber-400/50';
    rankBg = 'bg-slate-800 shadow-[0_0_15px_rgba(251,191,36,0.1)]';
    rankIconColor = 'text-amber-400';
  } else if (rank === 2) {
    rankBorder = 'border-slate-400/50';
    rankIconColor = 'text-slate-400';
  } else if (rank === 3) {
    rankBorder = 'border-amber-700/50';
    rankIconColor = 'text-amber-700';
  }

  const getPaceLabel = () => {
    switch (timeRange) {
      case 'DAY': return 'Remaining Today';
      case 'WEEK': return 'Remaining This Week';
      default: return 'Needed Daily';
    }
  };
  
  const getPaceValue = () => {
    if (timeRange === 'MONTH') return remainingDailyPace; 
    return Math.max(0, data.goal - data.income);
  };

  return (
    <div className={`rounded-xl border ${rankBorder} ${rankBg} p-5 flex flex-col h-full relative overflow-hidden transition-all hover:scale-[1.02] duration-300`}>
      {/* Rank Badge */}
      <div className="absolute top-0 right-0 p-3">
        {rank <= 3 ? (
          <Trophy className={`w-6 h-6 ${rankIconColor}`} />
        ) : (
          <span className="text-xl font-bold text-slate-700">#{rank}</span>
        )}
      </div>

      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative">
          <img 
            src={user.avatarUrl} 
            alt={user.name} 
            className={`w-14 h-14 rounded-full border-2 ${rank === 1 ? 'border-amber-400' : 'border-slate-700'}`} 
          />
          {rank === 1 && (
            <div className="absolute -bottom-1 -right-1 bg-amber-400 text-slate-900 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
              #1
            </div>
          )}
        </div>
        <div>
          <h3 className="font-bold text-white text-lg leading-tight">{user.name}</h3>
          <p className="text-xs text-slate-400 uppercase tracking-wide">Sales Manager</p>
        </div>
      </div>

      {/* Primary Goal */}
      <div className="mb-6">
        <GoalProgress 
          label={data.label}
          current={data.income} 
          target={data.goal}
          compact={true}
        />
      </div>

      {/* Secondary Metrics Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/50">
          <p className="text-[10px] text-slate-500 uppercase">{timeRange === 'DAY' ? 'Sales Today' : 'Sales Count'}</p>
          <p className="text-lg font-bold text-white mt-1">{data.sales}</p>
        </div>
        <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/50">
          <p className="text-[10px] text-slate-500 uppercase">Conversion</p>
          <p className="text-lg font-bold text-emerald-400 mt-1">{data.conversion.toFixed(1)}%</p>
        </div>
      </div>

      {/* Motivation / Pace Section */}
      <div className="mt-auto pt-4 border-t border-slate-700/50">
        <div className="flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-slate-400">{timeRange === 'MONTH' ? 'To hit month goal, you need:' : `To hit ${data.label} goal:`}</p>
            <p className="text-sm font-bold text-indigo-300">
              {currency(getPaceValue())} <span className="text-slate-500 font-normal">{timeRange === 'MONTH' ? '/ day' : 'left'}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
