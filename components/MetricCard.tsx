import React from 'react';

interface MetricCardProps {
  title: string;
  value: string;
  subValue?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  icon?: React.ReactNode;
  color?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subValue,
  trend,
  trendValue,
  icon,
  color = 'default'
}) => {
  const getBorderColor = () => {
    switch (color) {
      case 'primary': return 'border-blue-500/50';
      case 'success': return 'border-emerald-500/50';
      case 'warning': return 'border-amber-500/50';
      case 'danger': return 'border-rose-500/50';
      default: return 'border-slate-700';
    }
  };

  return (
    <div className={`p-5 rounded-xl bg-slate-800 border ${getBorderColor()} shadow-lg flex flex-col justify-between`}>
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider">{title}</h3>
        {icon && <div className="text-slate-500">{icon}</div>}
      </div>
      
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold text-white">{value}</span>
      </div>
      
      {(subValue || trendValue) && (
        <div className="mt-3 flex items-center justify-between text-xs">
          {subValue && <span className="text-slate-400">{subValue}</span>}
          {trendValue && (
            <span className={`px-2 py-0.5 rounded-full font-medium ${
              trend === 'up' ? 'bg-emerald-500/10 text-emerald-400' : 
              trend === 'down' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-700 text-slate-300'
            }`}>
              {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '•'} {trendValue}
            </span>
          )}
        </div>
      )}
    </div>
  );
};