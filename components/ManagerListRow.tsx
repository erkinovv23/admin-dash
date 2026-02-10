import React from 'react';
import { User, DashboardMetrics, Language } from '../types';
import { GoalProgress } from './GoalProgress';
import { Trophy } from 'lucide-react';
import { t } from '../utils/translations';

interface Props {
  user: User;
  metrics: DashboardMetrics;
  rank: number;
  lang: Language;
}

export const ManagerListRow: React.FC<Props> = ({ user, metrics, rank, lang }) => {
  // Determine styling based on rank
  let rankColor = 'text-slate-600';
  let rankBg = 'bg-slate-800';
  let borderColor = 'border-slate-700';

  if (rank === 1) {
    rankColor = 'text-amber-400';
    borderColor = 'border-amber-500/50';
    rankBg = 'bg-slate-800/80 shadow-[inset_0_0_20px_rgba(251,191,36,0.05)]';
  } else if (rank === 2) {
    rankColor = 'text-slate-300';
    borderColor = 'border-slate-500/50';
  } else if (rank === 3) {
    rankColor = 'text-amber-700';
    borderColor = 'border-amber-900/50';
  }

  return (
    <div className={`group relative rounded-lg border ${borderColor} ${rankBg} px-3 py-2 transition-all hover:bg-slate-750 hover:border-slate-600`}>
      <div className="flex flex-col lg:flex-row items-center gap-3 lg:gap-4">
        
        {/* Section 1: Identity & Rank (Fixed Width on Desktop) */}
        <div className="flex items-center gap-3 w-full lg:w-56 shrink-0">
          <div className="flex-shrink-0 w-6 flex justify-center">
             {rank <= 3 ? (
               <Trophy className={`w-5 h-5 ${rankColor}`} />
             ) : (
               <span className="text-sm font-bold text-slate-600">#{rank}</span>
             )}
          </div>
          
          <div className="relative">
            <img 
              src={user.avatarUrl} 
              alt={user.name} 
              className={`w-9 h-9 rounded-full border-2 ${rank === 1 ? 'border-amber-400' : 'border-slate-700'}`} 
            />
            {rank === 1 && (
              <div className="absolute -bottom-1 -right-1 bg-amber-400 text-slate-900 text-[8px] font-bold px-1 py-0 rounded-full leading-none">
                #1
              </div>
            )}
          </div>

          <div className="min-w-0">
            <h3 className="font-bold text-white text-sm truncate">{user.name}</h3>
            <p className="text-[10px] text-slate-400 uppercase tracking-wide">{t('salesManager', lang)}</p>
          </div>
        </div>

        {/* Section 2: Metrics Grid (Flexible) */}
        <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2 xl:gap-6 items-center border-t lg:border-t-0 border-slate-700/50 pt-2 lg:pt-0">
          
          {/* Conversion Rate */}
          <div className="flex flex-col items-center justify-center p-1 bg-slate-900/30 rounded-lg border border-slate-700/30 min-h-[42px]">
            <span className="text-[9px] text-slate-500 uppercase tracking-wider mb-0.5">{t('conversion', lang)}</span>
            <div className="flex items-baseline gap-1">
              <span className={`text-lg font-bold leading-none ${metrics.monthlyConversionRate >= 10 ? 'text-emerald-400' : 'text-white'}`}>
                {metrics.monthlyConversionRate.toFixed(1)}
              </span>
              <span className="text-[10px] text-slate-500">%</span>
            </div>
          </div>

          {/* Goals */}
          <GoalProgress 
            label={t('dailyGoal', lang)} 
            current={metrics.currentDailyIncome} 
            target={metrics.dailyGoal} 
            compact={true}
          />
          
          <GoalProgress 
            label={t('weeklyGoal', lang)}
            current={metrics.currentWeeklyIncome} 
            target={metrics.weeklyGoal} 
            compact={true}
          />
          
          <GoalProgress 
            label={t('monthlyGoal', lang)}
            current={metrics.currentMonthlyIncome} 
            target={metrics.monthlyGoal} 
            compact={true}
          />

        </div>
      </div>
    </div>
  );
};