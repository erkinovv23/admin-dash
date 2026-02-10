import React, { useState, useEffect } from 'react';
import { User, Deal, TimeRange, AdminConfig, Language, UserRole } from './types';
import { OfficeDashboard } from './components/OfficeDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { ManagerDashboard } from './components/ManagerDashboard';
import { LoginModal } from './components/LoginModal';
import { Calendar, Clock, BarChart3, ShieldCheck, Globe, LogOut, Loader2 } from 'lucide-react';
import { api } from './services/api';

const App: React.FC = () => {
  // --- Environment Configuration ---
  // If VITE_APP_MODE is 'TV', we skip login and show the Office Dashboard (Read Only)
  // We use optional chaining here because import.meta.env might be undefined in some environments
  const isTVMode = (import.meta as any).env?.VITE_APP_MODE === 'TV';

  // --- Data State ---
  const [users, setUsers] = useState<User[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [adminConfig, setAdminConfig] = useState<AdminConfig>({
    companyName: 'Loading...',
    totalMonthlyGoal: 0,
    standardWorkingDays: [1,2,3,4,5,6]
  });
  const [isLoading, setIsLoading] = useState(true);
  
  // --- Settings State ---
  const [language, setLanguage] = useState<Language>('UZ');
  const [timeRange, setTimeRange] = useState<TimeRange>('MONTH');
  
  // --- Auth State ---
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);

  // --- Initial Data Fetch & Session Restore ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [fetchedUsers, fetchedDeals, fetchedConfig] = await Promise.all([
          api.fetchUsers(),
          api.fetchDeals(),
          api.fetchSettings()
        ]);
        setUsers(fetchedUsers);
        setDeals(fetchedDeals);
        setAdminConfig(fetchedConfig);

        // Restore session
        const savedUserStr = localStorage.getItem('salesflow_user');
        if (savedUserStr && !isTVMode) {
            const savedUser = JSON.parse(savedUserStr);
            // Verify user still exists in fetched users
            const validUser = fetchedUsers.find(u => u.id === savedUser.id);
            if (validUser) {
                setCurrentUser(validUser);
                if (validUser.role === UserRole.ADMIN) {
                    setIsAdminDashboardOpen(true);
                }
            } else {
                localStorage.removeItem('salesflow_user');
            }
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // --- Handlers ---
  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('salesflow_user', JSON.stringify(user));
    if (user.role === UserRole.ADMIN) {
        setIsAdminDashboardOpen(true);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('salesflow_user');
    setIsAdminDashboardOpen(false);
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'UZ' ? 'RU' : 'UZ');
  };

  // --- Data Mutation Handlers ---

  const handleAddDeal = async (deal: Omit<Deal, 'id'>) => {
    try {
      const newDeal = await api.createDeal(deal);
      setDeals(prev => [...prev, newDeal]);
    } catch (e) {
      console.error("Error adding deal", e);
      alert("Failed to add deal");
    }
  };

  const handleUpdateDeal = async (updatedDeal: Deal) => {
    try {
      const savedDeal = await api.updateDeal(updatedDeal);
      setDeals(prev => prev.map(d => d.id === savedDeal.id ? savedDeal : d));
    } catch (e) {
      console.error("Error updating deal", e);
      alert("Failed to update deal");
    }
  };

  const handleDeleteDeal = async (dealId: string) => {
    try {
      await api.deleteDeal(dealId);
      setDeals(prev => prev.filter(d => d.id !== dealId));
    } catch (e) {
      console.error("Error deleting deal", e);
      alert("Failed to delete deal");
    }
  };

  const handleUpdateUsers = async (newUsers: User[]) => {
    setUsers(newUsers);
    for (const u of newUsers) {
        try {
            await api.updateUser(u);
        } catch(e) {
            console.error("Failed to sync user", u.name, e);
        }
    }
  };

  const handleUpdateConfig = async (newConfig: AdminConfig) => {
    try {
      setAdminConfig(newConfig);
      await api.updateSettings(newConfig);
    } catch(e) {
      console.error("Failed to update settings", e);
    }
  };

  // --- Navigation Labels ---
  const getLabel = (key: string) => {
     const labels: Record<string, Record<Language, string>> = {
       MONTH: { UZ: 'Oy', RU: 'Месяц' },
       WEEK: { UZ: 'Hafta', RU: 'Неделя' },
       DAY: { UZ: 'Kun', RU: 'День' },
       ADMIN: { UZ: 'Admin', RU: 'Админ' },
       EXIT: { UZ: 'Chiqish', RU: 'Выход' }
     };
     return labels[key]?.[language] || key;
  };

  const navItems: { id: TimeRange; label: string; icon: React.ReactNode }[] = [
    { id: 'MONTH', label: getLabel('MONTH'), icon: <Calendar className="w-4 h-4" /> },
    { id: 'WEEK', label: getLabel('WEEK'), icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'DAY', label: getLabel('DAY'), icon: <Clock className="w-4 h-4" /> },
  ];

  // --- Loading View ---
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
        <p className="text-slate-400">Loading {adminConfig.companyName}...</p>
      </div>
    );
  }

  // --- Auth Check ---
  // If NOT TV mode AND NOT logged in, show Login Modal
  if (!isTVMode && !currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
         <div className="absolute inset-0 overflow-hidden pointer-events-none">
             <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl"></div>
             <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl"></div>
         </div>
         <div className="text-center mb-8 relative z-10">
             <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/30 mb-4">
                 <BarChart3 className="w-8 h-8 text-white" />
             </div>
             <h1 className="text-3xl font-bold text-white mb-2">{adminConfig.companyName} Analytics</h1>
             <p className="text-slate-400">Please sign in to continue</p>
         </div>
         
         <LoginModal 
           isOpen={true} 
           onClose={() => {}} 
           onLoginSuccess={handleLoginSuccess}
           lang={language}
           users={users}
         />
      </div>
    );
  }

  // --- View Determination ---
  // TV Mode: Always Admin/Office View (Read Only, no specific user)
  // Admin User: Admin/Office View (With Edit rights via Overlay)
  // Manager User: Manager Dashboard

  const isAdminUser = currentUser?.role === UserRole.ADMIN;
  
  // Show Office Dashboard if: TV Mode OR Admin User
  const showOfficeDashboard = isTVMode || isAdminUser;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-20 shadow-sm">
        <div className="max-w-[1600px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between relative">
          
          {/* Left: Logo & Company Name */}
          <div className="flex items-center gap-3 shrink-0">
            {adminConfig.logoUrl ? (
              <img 
                src={adminConfig.logoUrl} 
                alt="Logo" 
                className="w-8 h-8 rounded-lg object-cover shadow-lg shadow-indigo-500/20"
              />
            ) : (
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
                {adminConfig.companyName.charAt(0)}
              </div>
            )}
            <div className="hidden md:block">
              <h1 className="font-bold text-lg text-white leading-tight">
                {adminConfig.companyName}
              </h1>
              {isTVMode && (
                 <p className="text-[10px] text-indigo-400 uppercase tracking-wider font-bold">Office Display</p>
              )}
              {currentUser && (
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">{currentUser.name}</p>
              )}
            </div>
          </div>

          {/* Center: Navigation Tabs */}
          <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <nav className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setTimeRange(item.id)}
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                    timeRange === item.id 
                      ? 'bg-indigo-600 text-white shadow-md' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </nav>
          </div>
          
          {/* Mobile Nav Fallback */}
          <div className="md:hidden">
            <nav className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setTimeRange(item.id)}
                  className={`p-1.5 rounded-md transition-all ${
                    timeRange === item.id 
                      ? 'bg-indigo-600 text-white shadow-md' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                  aria-label={item.label}
                >
                  {item.icon}
                </button>
              ))}
            </nav>
          </div>

          {/* Right: Actions */}
          <div className="shrink-0 flex items-center gap-2">
            <button 
              onClick={toggleLanguage}
              className="p-2 rounded-lg transition-colors flex items-center gap-2 text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <Globe className="w-5 h-5" />
              <span className="text-sm font-bold uppercase hidden md:inline">{language}</span>
            </button>

            <div className="h-6 w-px bg-slate-800 mx-1 hidden md:block"></div>

            {isAdminUser && (
               <button 
                onClick={() => setIsAdminDashboardOpen(true)}
                className="p-2 rounded-lg transition-colors flex items-center gap-2 text-emerald-400 bg-emerald-400/10 hover:bg-emerald-400/20"
               >
                 <ShieldCheck className="w-5 h-5" />
                 <span className="text-sm font-medium hidden md:inline">{getLabel('ADMIN')}</span>
               </button>
            )}
            
            {!isTVMode && (
               <button 
                onClick={handleLogout}
                className="p-2 rounded-lg transition-colors flex items-center gap-2 text-slate-400 hover:text-white hover:bg-slate-800"
                title={getLabel('EXIT')}
               >
                 <LogOut className="w-5 h-5" />
               </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-[1600px] mx-auto">
          {showOfficeDashboard ? (
            <OfficeDashboard 
              users={users} 
              deals={deals}
              timeRange={timeRange}
              standardWorkingDays={adminConfig.standardWorkingDays}
              lang={language}
            />
          ) : (
            currentUser && (
              <ManagerDashboard 
                user={currentUser}
                deals={deals}
                standardWorkingDays={adminConfig.standardWorkingDays}
                lang={language}
                onAddDeal={handleAddDeal}
                onUpdateDeal={handleUpdateDeal}
                onDeleteDeal={handleDeleteDeal}
                onLogout={handleLogout}
              />
            )
          )}
        </div>
      </main>

      {/* Admin Settings Overlay */}
      {isAdminUser && isAdminDashboardOpen && (
         <AdminDashboard 
           users={users}
           config={adminConfig}
           onUpdateUsers={handleUpdateUsers}
           onUpdateConfig={handleUpdateConfig}
           onClose={() => setIsAdminDashboardOpen(false)}
           lang={language}
         />
      )}
    </div>
  );
};

export default App;