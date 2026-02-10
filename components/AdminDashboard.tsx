import React, { useState } from 'react';
import { User, UserRole, AdminConfig, Language } from '../types';
import { X, Target, Users, Plus, Trash2, Check, AlertCircle, Phone, User as UserIcon, Calendar as CalendarIcon, ChevronLeft, ChevronRight, Settings, Upload, Image as ImageIcon, Lock, Loader2 } from 'lucide-react';
import { t, formatCurrency } from '../utils/translations';
import { FormattedNumberInput } from './FormattedNumberInput';
import { api } from '../services/api';

interface Props {
  users: User[];
  config: AdminConfig;
  onUpdateUsers: (newUsers: User[]) => void;
  onUpdateConfig: (newConfig: AdminConfig) => void;
  onClose: () => void;
  lang: Language;
}

const getDayLabel = (id: number, lang: Language) => {
  const days = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
  return t(days[id], lang);
};

export const AdminDashboard: React.FC<Props> = ({ users, config, onUpdateUsers, onUpdateConfig, onClose, lang }) => {
  const [activeTab, setActiveTab] = useState<'GOALS' | 'USERS' | 'SETTINGS'>('GOALS');
  const [scheduleModalUser, setScheduleModalUser] = useState<string | null>(null);
  
  // Modals state
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [deleteConfirmationId, setDeleteConfirmationId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // New User Form State
  const [newUserName, setNewUserName] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');

  // --- CALENDAR STATE ---
  const [viewDate, setViewDate] = useState(new Date());

  const currentYear = viewDate.getFullYear();
  const currentMonth = viewDate.getMonth();
  const monthName = viewDate.toLocaleString(lang === 'UZ' ? 'uz-UZ' : 'ru-RU', { month: 'long', year: 'numeric' });

  // Generate calendar grid
  const getCalendarDays = () => {
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    
    // Adjust to get Mon=0...Sun=6 for array mapping
    let startDayIndex = firstDay.getDay() - 1; 
    if (startDayIndex === -1) startDayIndex = 6; 
    
    const daysInMonth = lastDay.getDate();
    const days = [];
    
    // Padding
    for (let i = 0; i < startDayIndex; i++) {
      days.push(null);
    }
    
    // Days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(currentYear, currentMonth, i));
    }
    
    return days;
  };

  const calendarDays = getCalendarDays();

  const prevMonth = () => {
    setViewDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const nextMonth = () => {
    setViewDate(new Date(currentYear, currentMonth + 1, 1));
  };

  // --- GOAL LOGIC ---
  const handleTotalGoalChange = (newTotal: number) => {
    onUpdateConfig({ ...config, totalMonthlyGoal: newTotal });
    redistributeGoals(newTotal, users);
  };

  const handleManualGoalChange = (userId: string, amount: number) => {
    // 1. Mark this user as manual and set their amount
    const updatedUsers = users.map(u => 
      u.id === userId ? { ...u, monthlyGoal: amount, isManualGoal: true } : u
    );
    // 2. Redistribute remaining amount
    redistributeGoals(config.totalMonthlyGoal, updatedUsers);
  };

  const redistributeGoals = (total: number, currentUsers: User[]) => {
    const manualUsers = currentUsers.filter(u => u.isManualGoal);
    const autoUsers = currentUsers.filter(u => !u.isManualGoal);

    const manualTotal = manualUsers.reduce((sum, u) => sum + u.monthlyGoal, 0);
    const remainingAmount = Math.max(0, total - manualTotal);
    const amountPerAutoUser = autoUsers.length > 0 ? remainingAmount / autoUsers.length : 0;

    const finalUsers = currentUsers.map(u => {
      if (u.isManualGoal) return u;
      return { ...u, monthlyGoal: amountPerAutoUser };
    });

    onUpdateUsers(finalUsers);
  };

  // --- USER LOGIC ---
  const handleSaveNewUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserPhone || !newUserPassword) return;
    
    setIsProcessing(true);
    try {
      const newUserPayload = {
        name: newUserName,
        phone: newUserPhone,
        password: newUserPassword,
        role: UserRole.SALES_MANAGER,
        avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(newUserName)}&background=random`,
        monthlyGoal: 0,
        isManualGoal: false,
        workingDaysConfig: { type: 'STANDARD', customDays: [] } as any
      };

      const createdUser = await api.createUser(newUserPayload);
      
      // Add user then redistribute goals
      const newUsersList = [...users, createdUser];
      redistributeGoals(config.totalMonthlyGoal, newUsersList);
      
      // Reset and close
      setNewUserName('');
      setNewUserPhone('');
      setNewUserPassword('');
      setShowAddUserModal(false);
    } catch (err) {
      console.error(err);
      alert('Failed to create user');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmationId) return;

    setIsProcessing(true);
    try {
      await api.deleteUser(deleteConfirmationId);
      
      // 1. Remove user locally
      const newUsersList = users.filter(u => u.id !== deleteConfirmationId);
      
      // 2. Redistribute the SAME total goal among fewer users
      redistributeGoals(config.totalMonthlyGoal, newUsersList);
      
      setDeleteConfirmationId(null);
    } catch (err) {
      console.error(err);
      alert('Failed to delete user');
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleStandardDay = (dayId: number) => {
    let newDays = [...config.standardWorkingDays];
    if (newDays.includes(dayId)) {
      newDays = newDays.filter(d => d !== dayId);
    } else {
      newDays.push(dayId);
    }
    onUpdateConfig({ ...config, standardWorkingDays: newDays });
  };

  // --- SCHEDULE LOGIC ---
  const saveSchedule = (userId: string, days: number[]) => {
    const updatedUsers = users.map(u => 
      u.id === userId 
        ? { ...u, workingDaysConfig: { type: 'CUSTOM', customDays: days } as any } 
        : u
    );
    onUpdateUsers(updatedUsers);
    setScheduleModalUser(null);
  };

  const resetToStandard = (userId: string) => {
    const updatedUsers = users.map(u => 
        u.id === userId 
          ? { ...u, workingDaysConfig: { type: 'STANDARD', customDays: [] } as any } 
          : u
      );
      onUpdateUsers(updatedUsers);
      setScheduleModalUser(null);
  };

  // --- SETTINGS LOGIC ---
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateConfig({ ...config, logoUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    onUpdateConfig({ ...config, logoUrl: undefined });
  };

  const managers = users.filter(u => u.role === UserRole.SALES_MANAGER);
  const realToday = new Date();
  const DAYS_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Mon to Sun

  return (
    <div className="fixed inset-0 z-40 bg-slate-950 flex flex-col animate-in slide-in-from-bottom duration-300">
      {/* Header */}
      <div className="bg-slate-900 border-b border-slate-800 p-4 flex justify-between items-center shadow-md">
        <div className="flex items-center gap-3">
          {config.logoUrl ? (
            <img 
              src={config.logoUrl} 
              alt="Logo" 
              className="w-9 h-9 rounded-lg object-cover shadow-lg shadow-indigo-500/20"
            />
          ) : (
            <div className="p-2 bg-indigo-600 rounded-lg">
              <Target className="w-5 h-5 text-white" />
            </div>
          )}
          <div>
            <h1 className="text-xl font-bold text-white">{t('adminPanel', lang)}</h1>
            <p className="text-xs text-slate-400">{t('dashboard', lang)}</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors flex items-center gap-2"
        >
          <X className="w-4 h-4" /> {t('exit', lang)}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 bg-slate-900/50">
        <button 
          onClick={() => setActiveTab('GOALS')}
          className={`px-8 py-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'GOALS' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          <Target className="w-4 h-4" /> {t('goalsManagement', lang)}
        </button>
        <button 
           onClick={() => setActiveTab('USERS')}
           className={`px-8 py-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${
             activeTab === 'USERS' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'
           }`}
        >
          <Users className="w-4 h-4" /> {t('userManagement', lang)}
        </button>
        <button 
           onClick={() => setActiveTab('SETTINGS')}
           className={`px-8 py-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${
             activeTab === 'SETTINGS' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'
           }`}
        >
          <Settings className="w-4 h-4" /> {t('settings', lang)}
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-6 md:p-10 max-w-6xl mx-auto w-full">
        
        {/* --- GOALS TAB --- */}
        {activeTab === 'GOALS' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Total Goal Input */}
            <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h2 className="text-lg font-bold text-white mb-1">{t('totalMonthlyGoal', lang)}</h2>
                <p className="text-slate-400 text-sm">{t('totalGoalDesc', lang)}</p>
              </div>
              <div className="flex items-center gap-3 bg-slate-950 p-2 rounded-lg border border-slate-800">
                <span className="text-slate-500 font-bold pl-2 text-xs">UZS</span>
                <FormattedNumberInput 
                  value={config.totalMonthlyGoal}
                  onChange={handleTotalGoalChange}
                  className="bg-transparent text-2xl font-bold text-white focus:outline-none w-48"
                  placeholder="0"
                />
              </div>
            </div>

            {/* Manager List for Goals */}
            <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
              <div className="p-4 bg-slate-800/50 border-b border-slate-700 flex justify-between items-center">
                 <h3 className="font-semibold text-white">{t('individualAllocations', lang)}</h3>
                 <span className="text-xs text-slate-400">
                   {t('remainingAllocation', lang)}: {formatCurrency(Math.max(0, config.totalMonthlyGoal - managers.reduce((s,u) => s + u.monthlyGoal, 0)))}
                 </span>
              </div>
              <table className="w-full text-left">
                <thead className="bg-slate-950/50 text-slate-500 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="p-4 font-medium">{t('manager', lang)}</th>
                    <th className="p-4 font-medium">{t('distributionType', lang)}</th>
                    <th className="p-4 font-medium text-right">{t('monthlyGoal', lang)}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {managers.map(user => (
                    <tr key={user.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={user.avatarUrl} alt="" className="w-8 h-8 rounded-full" />
                          <span className="font-medium text-white">{user.name}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`text-xs px-2 py-1 rounded-full border ${
                          user.isManualGoal 
                           ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                           : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                        }`}>
                          {user.isManualGoal ? t('manualOverride', lang) : t('autoCalculated', lang)}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="inline-flex items-center gap-2 bg-slate-950 border border-slate-700 rounded-md px-3 py-1.5 focus-within:border-indigo-500 transition-colors">
                          <FormattedNumberInput 
                            value={Math.round(user.monthlyGoal)}
                            onChange={(val) => handleManualGoalChange(user.id, val)}
                            className="bg-transparent text-white font-medium text-right w-32 focus:outline-none"
                            placeholder="0"
                            align="right"
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- USERS TAB --- */}
        {activeTab === 'USERS' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Global Settings & Calendar */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Flexible Standard Schedule Selector */}
              <div className="lg:col-span-1 bg-slate-900 border border-slate-700 rounded-xl p-6 flex flex-col justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white mb-1">{t('standardSchedule', lang)}</h2>
                  <p className="text-slate-400 text-sm mb-6">{t('standardScheduleDesc', lang)}</p>
                  
                  <div className="grid grid-cols-4 gap-2 mb-4">
                    {DAYS_ORDER.map(dayId => {
                       const isSelected = config.standardWorkingDays.includes(dayId);
                       return (
                         <button
                           key={dayId}
                           onClick={() => toggleStandardDay(dayId)}
                           className={`p-2 rounded-lg border flex flex-col items-center justify-center transition-all ${
                             isSelected 
                              ? 'bg-indigo-600 border-indigo-500 text-white' 
                              : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-750'
                           }`}
                         >
                           <span className="text-xs font-bold">{getDayLabel(dayId, lang)}</span>
                         </button>
                       )
                    })}
                  </div>
                  
                  <p className="text-xs text-slate-500">
                    {t('selectedDaysNote', lang)}
                  </p>
                </div>
              </div>

              {/* Calendar Card */}
              <div className="lg:col-span-2 bg-slate-900 border border-slate-700 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5 text-indigo-400" />
                    <h3 className="font-bold text-white capitalize">{monthName}</h3>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={prevMonth} className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"><ChevronLeft className="w-5 h-5" /></button>
                    <button onClick={nextMonth} className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"><ChevronRight className="w-5 h-5" /></button>
                  </div>
                </div>
                
                <div className="grid grid-cols-7 gap-2 text-center mb-2">
                  {DAYS_ORDER.map(d => (
                    <div key={d} className="text-xs font-bold text-slate-500 uppercase">{getDayLabel(d, lang)}</div>
                  ))}
                </div>
                
                <div className="grid grid-cols-7 gap-2">
                   {calendarDays.map((date, i) => {
                      if (!date) return <div key={`empty-${i}`} className="h-10 md:h-12" />;
                      
                      const isToday = realToday.getDate() === date.getDate() && realToday.getMonth() === date.getMonth() && realToday.getFullYear() === date.getFullYear();
                      const dayOfWeek = date.getDay(); // 0 = Sun
                      
                      // Check if it's a standard working day based on config array
                      const isWorkingDay = config.standardWorkingDays.includes(dayOfWeek);

                      return (
                        <div 
                          key={i} 
                          className={`
                            h-10 md:h-12 rounded-lg flex items-center justify-center text-sm font-medium border transition-all
                            ${isToday 
                              ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.2)]' 
                              : 'border-transparent'}
                            ${!isToday && isWorkingDay 
                              ? 'bg-slate-800 text-slate-200' 
                              : ''}
                            ${!isToday && !isWorkingDay 
                              ? 'bg-slate-950 text-slate-700' 
                              : ''}
                          `}
                        >
                          {date.getDate()}
                        </div>
                      );
                   })}
                </div>
              </div>
            </div>

            {/* Users List */}
            <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
               <div className="p-4 bg-slate-800/50 border-b border-slate-700 flex justify-between items-center">
                 <h3 className="font-semibold text-white">{t('salesTeam', lang)}</h3>
                 <button 
                  onClick={() => setShowAddUserModal(true)}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-md flex items-center gap-2 transition-colors"
                 >
                   <Plus className="w-4 h-4" /> {t('addManager', lang)}
                 </button>
              </div>
              <table className="w-full text-left">
                <thead className="bg-slate-950/50 text-slate-500 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="p-4 font-medium">{t('manager', lang)}</th>
                    <th className="p-4 font-medium">{t('contact', lang)}</th>
                    <th className="p-4 font-medium">{t('scheduleMode', lang)}</th>
                    <th className="p-4 font-medium text-right">{t('actions', lang)}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {managers.map(user => (
                    <tr key={user.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={user.avatarUrl} alt="" className="w-8 h-8 rounded-full" />
                          <div>
                             <p className="font-medium text-white">{user.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2 text-slate-400">
                           <Phone className="w-3 h-3" />
                           <span className="text-sm">{user.phone}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                           <span className={`w-2 h-2 rounded-full ${user.workingDaysConfig.type === 'CUSTOM' ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
                           <span className="text-sm text-slate-300">
                             {user.workingDaysConfig.type === 'CUSTOM' ? t('individual', lang) : t('standard', lang)}
                           </span>
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          {user.workingDaysConfig.type === 'STANDARD' 
                            ? `${config.standardWorkingDays.length} ${t('daysWeek', lang)}`
                            : `${user.workingDaysConfig.customDays.length} ${t('daysWeek', lang)}`
                          }
                        </div>
                      </td>
                      <td className="p-4 text-right">
                         <div className="flex justify-end gap-2">
                            <button 
                              onClick={() => setScheduleModalUser(user.id)}
                              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-md transition-colors"
                            >
                              {t('editSchedule', lang)}
                            </button>
                            <button 
                              onClick={() => setDeleteConfirmationId(user.id)}
                              className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-md transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                         </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- SETTINGS TAB --- */}
        {activeTab === 'SETTINGS' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="max-w-4xl mx-auto space-y-6">
              
              {/* Branding Section */}
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-6 border-b border-slate-800 pb-4">
                  <Settings className="w-6 h-6 text-indigo-400" />
                  <div>
                    <h2 className="text-lg font-bold text-white">{t('settings', lang)}</h2>
                    <p className="text-sm text-slate-400">{t('settingsDesc', lang)}</p>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Company Name */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      {t('companyName', lang)}
                    </label>
                    <input 
                      type="text" 
                      value={config.companyName}
                      onChange={(e) => onUpdateConfig({ ...config, companyName: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                  </div>

                  {/* Logo Upload */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      {t('logo', lang)}
                    </label>
                    
                    <div className="flex items-start gap-6">
                      <div className="shrink-0">
                        {config.logoUrl ? (
                          <div className="relative group">
                             <img 
                               src={config.logoUrl} 
                               alt="Company Logo" 
                               className="w-24 h-24 rounded-xl object-cover border-2 border-slate-700"
                             />
                             <button 
                               onClick={handleRemoveLogo}
                               className="absolute -top-2 -right-2 bg-rose-500 text-white p-1 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                               title={t('removeLogo', lang)}
                             >
                               <X className="w-4 h-4" />
                             </button>
                          </div>
                        ) : (
                          <div className="w-24 h-24 rounded-xl bg-slate-800 border-2 border-dashed border-slate-600 flex items-center justify-center">
                            <ImageIcon className="w-8 h-8 text-slate-500" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1">
                        <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-slate-700 rounded-xl cursor-pointer bg-slate-900/50 hover:bg-slate-800 transition-colors group">
                           <div className="flex flex-col items-center justify-center pt-5 pb-6">
                              <Upload className="w-6 h-6 text-slate-400 group-hover:text-indigo-400 mb-2" />
                              <p className="text-sm text-slate-400 group-hover:text-slate-300">{t('uploadLogo', lang)}</p>
                           </div>
                           <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                        </label>
                        <p className="mt-2 text-xs text-slate-500">
                          {t('recommendedSize', lang)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Schedule Modal */}
      {scheduleModalUser && (
        <ScheduleEditor 
          userId={scheduleModalUser}
          users={users}
          standardWorkingDays={config.standardWorkingDays}
          onSave={saveSchedule}
          onReset={resetToStandard}
          onClose={() => setScheduleModalUser(null)}
          lang={lang}
        />
      )}

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-700 overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-400" />
                {t('addNewManager', lang)}
              </h3>
              <button onClick={() => setShowAddUserModal(false)}><X className="w-5 h-5 text-slate-400 hover:text-white" /></button>
            </div>
            <form onSubmit={handleSaveNewUser} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">{t('fullName', lang)}</label>
                <div className="relative">
                   <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                   <input 
                    type="text" 
                    required
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g. Jane Doe"
                   />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">{t('phoneNumber', lang)}</label>
                <div className="relative">
                   <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                   <input 
                    type="text" 
                    required
                    value={newUserPhone}
                    onChange={(e) => setNewUserPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="+998..."
                   />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">{t('password', lang)}</label>
                <div className="relative">
                   <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                   <input 
                    type="password" 
                    required
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="****"
                   />
                </div>
              </div>
              <div className="pt-2">
                 <button 
                  type="submit"
                  disabled={isProcessing}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center"
                 >
                   {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : t('createManager', lang)}
                 </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmationId && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
           <div className="bg-slate-900 w-full max-w-sm rounded-xl shadow-2xl border border-slate-700 p-6 text-center">
              <div className="w-12 h-12 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                 <AlertCircle className="w-6 h-6 text-rose-500" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{t('deleteManagerQuestion', lang)}</h3>
              <p className="text-slate-400 text-sm mb-6">
                {t('deleteManagerDesc', lang)}
              </p>
              <div className="flex gap-3">
                 <button 
                  onClick={() => setDeleteConfirmationId(null)}
                  className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-medium transition-colors"
                 >
                   {t('cancel', lang)}
                 </button>
                 <button 
                  onClick={handleConfirmDelete}
                  disabled={isProcessing}
                  className="flex-1 px-4 py-2 bg-rose-600 hover:bg-rose-500 disabled:bg-rose-600/50 text-white rounded-lg font-medium transition-colors flex justify-center items-center"
                 >
                   {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : t('deleteConfirm', lang)}
                 </button>
              </div>
           </div>
         </div>
      )}
    </div>
  );
};

// Sub-component for editing schedule
const ScheduleEditor: React.FC<{
  userId: string; 
  users: User[]; 
  standardWorkingDays: number[];
  onSave: (id: string, days: number[]) => void;
  onReset: (id: string) => void;
  onClose: () => void;
  lang: Language;
}> = ({ userId, users, standardWorkingDays, onSave, onReset, onClose, lang }) => {
  const user = users.find(u => u.id === userId);
  // Default to M-F if nothing set in custom, or existing custom days
  const [selectedDays, setSelectedDays] = useState<number[]>(
    user?.workingDaysConfig.type === 'CUSTOM' ? user.workingDaysConfig.customDays : standardWorkingDays
  );

  const toggleDay = (id: number) => {
    if (selectedDays.includes(id)) {
      setSelectedDays(selectedDays.filter(d => d !== id));
    } else {
      setSelectedDays([...selectedDays, id]);
    }
  };

  const DAYS_ORDER = [1, 2, 3, 4, 5, 6, 0];

  if (!user) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl border border-slate-700 p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-white">{t('editScheduleTitle', lang)}: {user.name}</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400" /></button>
        </div>
        
        <p className="text-sm text-slate-400 mb-4">{t('selectWorkingDays', lang)}</p>

        <div className="grid grid-cols-4 gap-3 mb-6">
          {DAYS_ORDER.map(dayId => {
             const isSelected = selectedDays.includes(dayId);
             return (
               <button
                 key={dayId}
                 onClick={() => toggleDay(dayId)}
                 className={`p-3 rounded-lg border flex flex-col items-center justify-center transition-all ${
                   isSelected 
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-750'
                 }`}
               >
                 <span className="font-bold">{getDayLabel(dayId, lang)}</span>
                 {isSelected && <Check className="w-3 h-3 mt-1" />}
               </button>
             )
          })}
        </div>

        <div className="flex gap-3 pt-4 border-t border-slate-800">
           <button 
             onClick={() => onSave(userId, selectedDays)}
             className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 rounded-lg"
           >
             {t('saveCustomSchedule', lang)}
           </button>
           <button 
             onClick={() => onReset(userId)}
             className="px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium py-2 rounded-lg"
           >
             {t('resetToStandard', lang)}
           </button>
        </div>
      </div>
    </div>
  );
};