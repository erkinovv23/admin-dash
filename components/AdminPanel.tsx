import React, { useState } from 'react';
import { User } from '../types';
import { Settings, User as UserIcon, Calendar, Save } from 'lucide-react';

interface Props {
  users: User[];
  onUpdateUser: (updatedUser: User) => void;
}

export const AdminPanel: React.FC<Props> = ({ users, onUpdateUser }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [goalInput, setGoalInput] = useState<number>(0);
  const [workSundaysInput, setWorkSundaysInput] = useState<boolean>(false);

  const startEdit = (user: User) => {
    setEditingId(user.id);
    setGoalInput(user.monthlyGoal);
    // Check if Sunday (0) is in customDays. If STANDARD, assume false as we don't have global config here.
    const worksSunday = user.workingDaysConfig.type === 'CUSTOM' && user.workingDaysConfig.customDays.includes(0);
    setWorkSundaysInput(worksSunday);
  };

  const saveEdit = () => {
    const user = users.find(u => u.id === editingId);
    if (user) {
      // Logic to update working days. If we are toggling Sunday, we switch to CUSTOM mode.
      // We assume standard days are Mon-Sat (1-6) if switching from STANDARD.
      let newCustomDays: number[] = [];
      
      if (user.workingDaysConfig.type === 'CUSTOM') {
        const daysSet = new Set<number>(user.workingDaysConfig.customDays);
        if (workSundaysInput) daysSet.add(0);
        else daysSet.delete(0);
        newCustomDays = Array.from<number>(daysSet).sort((a, b) => a - b);
      } else {
        // Switching from Standard
        newCustomDays = [1, 2, 3, 4, 5, 6]; // Mon-Sat
        if (workSundaysInput) newCustomDays.unshift(0); // Add Sunday
      }

      const updatedUser: User = {
        ...user,
        monthlyGoal: goalInput,
        workingDaysConfig: {
          type: 'CUSTOM',
          customDays: newCustomDays
        }
      };
      onUpdateUser(updatedUser);
      setEditingId(null);
    }
  };

  // Only show Sales Managers
  const managers = users.filter(u => u.role === 'SALES_MANAGER');

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-3 border-b border-slate-800 pb-6">
        <div className="p-3 bg-indigo-500/20 rounded-lg text-indigo-400">
            <Settings className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Admin Configuration</h1>
          <p className="text-slate-400">Manage sales targets and working schedules.</p>
        </div>
      </div>

      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-700">
          <h2 className="text-lg font-semibold text-white">Sales Team Management</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-900/50 text-slate-400 text-xs uppercase tracking-wider">
              <tr>
                <th className="p-6 font-medium">Sales Manager</th>
                <th className="p-6 font-medium">Monthly Goal</th>
                <th className="p-6 font-medium">Work Sundays?</th>
                <th className="p-6 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {managers.map(user => (
                <tr key={user.id} className="hover:bg-slate-700/30 transition-colors">
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <img src={user.avatarUrl} alt={user.name} className="w-10 h-10 rounded-full bg-slate-700" />
                      <div>
                        <p className="font-medium text-white">{user.name}</p>
                        <p className="text-xs text-slate-500">ID: {user.id}</p>
                      </div>
                    </div>
                  </td>
                  
                  {editingId === user.id ? (
                    <>
                      <td className="p-6">
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                          <input 
                            type="number" 
                            className="bg-slate-900 border border-slate-600 rounded-lg py-2 pl-7 pr-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 w-32"
                            value={goalInput}
                            onChange={(e) => setGoalInput(Number(e.target.value))}
                          />
                        </div>
                      </td>
                      <td className="p-6">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="w-4 h-4 rounded border-slate-600 bg-slate-900 text-indigo-500 focus:ring-indigo-500"
                            checked={workSundaysInput}
                            onChange={(e) => setWorkSundaysInput(e.target.checked)}
                          />
                          <span className="text-sm text-slate-300">Enabled</span>
                        </label>
                      </td>
                      <td className="p-6 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={saveEdit}
                            className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/30 transition-colors"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => setEditingId(null)}
                            className="p-2 bg-slate-700 text-slate-400 rounded-lg hover:bg-slate-600 transition-colors text-xs font-medium"
                          >
                            Cancel
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="p-6 font-medium text-white">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(user.monthlyGoal)}
                      </td>
                      <td className="p-6">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          (user.workingDaysConfig.type === 'CUSTOM' && user.workingDaysConfig.customDays.includes(0))
                            ? 'bg-indigo-500/10 text-indigo-400' 
                            : 'bg-slate-700 text-slate-400'
                        }`}>
                          {(user.workingDaysConfig.type === 'CUSTOM' && user.workingDaysConfig.customDays.includes(0)) ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td className="p-6 text-right">
                        <button 
                          onClick={() => startEdit(user)}
                          className="text-slate-400 hover:text-white transition-colors"
                        >
                          Edit
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};