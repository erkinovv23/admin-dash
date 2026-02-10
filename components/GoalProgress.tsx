import React from 'react';
import { formatCurrency, formatCompactCurrency } from '../utils/translations';

interface GoalProgressProps {
  label: string;
  current: number;
  target: number;
  formatAsCurrency?: boolean;
  compact?: boolean;
  className?: string;
  achievedText?: string;
}

export const GoalProgress: React.FC<GoalProgressProps> = ({ 
  label, 
  current, 
  target,
  formatAsCurrency = true,
  compact = false,
  className = '',
  achievedText = 'Achieved'
}) => {
  const percent = target > 0 ? Math.min((current / target) * 100, 100) : 0;
  
  // Logic for colors
  let colorClass = 'bg-emerald-500'; 
  if (percent < 33) colorClass = 'bg-rose-500';
  else if (percent < 66) colorClass = 'bg-amber-400';

  const formatValue = (val: number) => {
    if (!formatAsCurrency) return val.toLocaleString();
    // Use compact format (e.g., UZS 255M) if in compact mode, otherwise standard currency
    return compact ? formatCompactCurrency(val) : formatCurrency(val);
  };

  return (
    <div className={`${compact ? 'mb-0' : 'mb-6'} ${className}`}>
      <div className="flex justify-between items-end mb-1">
        <span className={`${compact ? 'text-[10px] uppercase tracking-wider' : 'text-sm'} font-medium text-slate-400`}>{label}</span>
        <div className="text-right">
          <span className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-white`}>{formatValue(current)}</span>
          <span className="text-[10px] text-slate-500 mx-1">/</span>
          <span className="text-[10px] text-slate-400">{formatValue(target)}</span>
        </div>
      </div>
      <div className={`${compact ? 'h-1.5' : 'h-3'} w-full bg-slate-700 rounded-full overflow-hidden`}>
        <div 
          className={`h-full ${colorClass} transition-all duration-1000 ease-out`}
          style={{ width: `${percent}%` }}
        />
      </div>
      {!compact && (
        <div className="mt-1 text-right">
          <span className={`text-xs font-medium ${
            percent >= 100 ? 'text-emerald-400' : 'text-slate-500'
          }`}>
            {percent.toFixed(1)}% {achievedText}
          </span>
        </div>
      )}
    </div>
  );
};