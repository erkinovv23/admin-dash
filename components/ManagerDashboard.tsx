import React, { useState, useMemo } from 'react';
import { User, Deal, Language } from '../types';
import { calculateMetrics } from '../utils/analytics';
import { t, formatCurrency } from '../utils/translations';
import { MetricCard } from './MetricCard';
import { GoalProgress } from './GoalProgress';
import { FormattedNumberInput } from './FormattedNumberInput';
import { DollarSign, Target, Users, TrendingUp, Plus, Edit2, Trash2, X, Check, Search } from 'lucide-react';

interface Props {
  user: User;
  deals: Deal[];
  standardWorkingDays: number[];
  lang: Language;
  onAddDeal: (deal: Omit<Deal, 'id'>) => void;
  onUpdateDeal: (deal: Deal) => void;
  onDeleteDeal: (dealId: string) => void;
  onLogout: () => void;
}

export const ManagerDashboard: React.FC<Props> = ({
  user,
  deals,
  standardWorkingDays,
  lang,
  onAddDeal,
  onUpdateDeal,
  onDeleteDeal,
  onLogout
}) => {
  const metrics = useMemo(() => calculateMetrics(user, deals, standardWorkingDays), [user, deals, standardWorkingDays]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);

  // Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [amount, setAmount] = useState(0);
  // Status is now derived from amount: >0 WON, 0 LOST.
  // We keep 'status' state for visual feedback if needed, but primarily logic drives it.

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    // Auto-determine status
    const finalStatus = amount > 0 ? 'WON' : 'LOST';

    if (editingDeal) {
      onUpdateDeal({
        ...editingDeal,
        customerName,
        customerPhone,
        amount,
        status: finalStatus
      });
      setEditingDeal(null);
    } else {
      onAddDeal({
        userId: user.id,
        customerName,
        customerPhone,
        amount,
        status: finalStatus,
        date: new Date().toISOString() // Current date for new entries
      });
    }
    resetForm();
    setShowAddModal(false);
  };

  const startEdit = (deal: Deal) => {
    setEditingDeal(deal);
    setCustomerName(deal.customerName);
    setCustomerPhone(deal.customerPhone || '');
    setAmount(deal.amount);
    setShowAddModal(true);
  };

  const resetForm = () => {
    setCustomerName('');
    setCustomerPhone('');
    setAmount(0);
  };

  // Sort deals by date descending
  const userDeals = deals
    .filter(d => d.userId === user.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="flex-1 p-6 space-y-8">

      {/* Overview Metrics */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">{t('myPerformance', lang)}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title={t('officeTotalRevenue', lang)}
            value={formatCurrency(metrics.totalIncome)}
            subValue={`${t('goal', lang)}: ${formatCurrency(metrics.monthlyGoal)}`}
            icon={<DollarSign className="w-5 h-5" />}
            color="primary"
          />
          <MetricCard
            title={t('conversion', lang)}
            value={`${metrics.conversionRate.toFixed(1)}%`}
            subValue={`${metrics.totalSalesCount}/${metrics.totalLeads} ${t('deals', lang)}`}
            icon={<TrendingUp className="w-5 h-5" />}
            color="success"
          />
          <MetricCard
            title={t('deals', lang)}
            value={metrics.totalSalesCount.toString()}
            subValue={t('closedWon', lang)}
            icon={<Target className="w-5 h-5" />}
          />
          <MetricCard
            title={t('leads', lang)}
            value={metrics.totalLeads.toString()}
            subValue={t('totalReceived', lang)}
            icon={<Users className="w-5 h-5" />}
          />
        </div>
      </div>

      {/* Goals Progress */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h3 className="font-semibold text-white mb-6">{t('goalsManagement', lang)}</h3>
          <GoalProgress
            label={t('monthlyGoal', lang)}
            current={metrics.currentMonthlyIncome}
            target={metrics.monthlyGoal}
          />
          <div className="grid grid-cols-2 gap-6 mt-4">
            <GoalProgress
              label={t('weeklyGoal', lang)}
              current={metrics.currentWeeklyIncome}
              target={metrics.weeklyGoal}
              compact
            />
            <GoalProgress
              label={t('dailyGoal', lang)}
              current={metrics.currentDailyIncome}
              target={metrics.dailyGoal}
              compact
            />
          </div>
        </div>

        {/* Motivation / Remaining */}
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 flex flex-col justify-center">
          <div className="text-center">
            <p className="text-slate-400 text-sm uppercase tracking-wide mb-2">{t('remaining', lang)} {t('monthly', lang)}</p>
            <p className="text-4xl font-bold text-white mb-1">{formatCurrency(metrics.remainingMonthlyAmount)}</p>
            <p className="text-rose-400 font-medium text-sm">{metrics.remainingMonthlyPercent.toFixed(1)}% {t('remaining', lang)}</p>
          </div>
          <div className="mt-8 pt-8 border-t border-slate-700 grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="text-xs text-slate-500 uppercase">{t('weekly', lang)} {t('goal', lang)}</p>
              <p className="text-lg font-bold text-amber-400 mt-1">{formatCurrency(metrics.remainingWeeklyTarget)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase">{t('daily', lang)} {t('goal', lang)}</p>
              <p className="text-lg font-bold text-indigo-400 mt-1">{formatCurrency(metrics.remainingDailyTarget)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Lead Management Section */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
          <h3 className="font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            {t('leadManagement', lang)}
          </h3>
          <button
            onClick={() => { resetForm(); setShowAddModal(true); }}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" /> {t('addLead', lang)}
          </button>
        </div>

        {/* Deals Table */}
        <div className="overflow-x-auto">
          {userDeals.length > 0 ? (
            <table className="w-full text-left">
              <thead className="bg-slate-900/50 text-slate-400 text-xs uppercase tracking-wider">
                <tr>
                  <th className="p-4 font-medium">{t('customerName', lang)}</th>
                  <th className="p-4 font-medium">{t('date', lang)}</th>
                  <th className="p-4 font-medium">{t('amount', lang)}</th>
                  <th className="p-4 font-medium">{t('status', lang)}</th>
                  <th className="p-4 font-medium text-right">{t('actions', lang)}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {userDeals.map(deal => (
                  <tr key={deal.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="p-4 font-medium text-white">
                      <div>{deal.customerName}</div>
                      {deal.customerPhone && <div className="text-xs text-slate-500">{deal.customerPhone}</div>}
                    </td>
                    <td className="p-4 text-slate-300 text-sm">{deal.date.split('T')[0]}</td>
                    <td className="p-4 text-white font-mono">{formatCurrency(deal.amount)}</td>
                    <td className="p-4">
                      <span className={`text-xs px-2 py-1 rounded-full border ${deal.status === 'WON'
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                        : deal.status === 'LOST'
                          ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                          : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                        }`}>
                        {deal.status === 'WON' ? 'Sotildi' : deal.status === 'LOST' ? t('statusLost', lang) : t('statusLead', lang)}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => startEdit(deal)} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-md">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => onDeleteDeal(deal.id)} className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-md">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-8 text-center text-slate-500">
              {t('noDeals', lang)}
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-700 overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">
                {editingDeal ? t('edit', lang) : t('addLead', lang)}
              </h3>
              <button onClick={() => setShowAddModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">

              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">{t('customerName', lang)}</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">{t('phoneNumber', lang) || "Phone Number"}</label>
                <input
                  type="text"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="+998 90 123 45 67"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">{t('amount', lang)}</label>
                <FormattedNumberInput
                  value={amount}
                  onChange={setAmount}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="0"
                />
                <p className="text-xs text-slate-500 mt-2">
                  {amount > 0
                    ? <span className="text-emerald-400">Status: Sotildi (WON)</span>
                    : <span className="text-rose-400">Status: Sotilmadi (LOST)</span>
                  }
                </p>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-lg mt-2"
              >
                {t('saveDeal', lang)}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};