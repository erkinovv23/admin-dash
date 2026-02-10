import { supabase } from '../lib/supabase';
import { User, Deal, AdminConfig, UserRole, WorkingDaysConfig } from '../types';

// --- Mappers ---

const mapUserFromDB = (row: any): User => ({
  id: row.id,
  name: row.name,
  phone: row.phone,
  password: row.password,
  role: row.role as UserRole,
  avatarUrl: row.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(row.name)}&background=random`,
  monthlyGoal: Number(row.monthly_goal) || 0,
  isManualGoal: row.is_manual_goal,
  workingDaysConfig: row.working_days_config as WorkingDaysConfig
});

const mapDealFromDB = (row: any): Deal => ({
  id: row.id,
  userId: row.user_id,
  customerName: row.customer_name,
  customerPhone: row.customer_phone || '', // Handle missing legacy data
  amount: Number(row.amount),
  date: row.date,
  status: row.status
});

const mapSettingsFromDB = (row: any): AdminConfig => ({
  totalMonthlyGoal: Number(row.total_monthly_goal) || 0,
  standardWorkingDays: row.standard_working_days || [1, 2, 3, 4, 5, 6],
  companyName: row.company_name || 'SalesFlow',
  logoUrl: row.logo_url
});

// --- API Methods ---

export const api = {
  // Users
  fetchUsers: async (): Promise<User[]> => {
    const { data, error } = await supabase.from('app_users').select('*');
    if (error) throw error;
    return data.map(mapUserFromDB);
  },

  createUser: async (user: Omit<User, 'id'>) => {
    const { data, error } = await supabase.from('app_users').insert({
      name: user.name,
      phone: user.phone,
      password: user.password,
      role: user.role,
      avatar_url: user.avatarUrl,
      monthly_goal: user.monthlyGoal,
      is_manual_goal: user.isManualGoal,
      working_days_config: user.workingDaysConfig
    }).select().single();

    if (error) throw error;
    return mapUserFromDB(data);
  },

  updateUser: async (user: User) => {
    const { data, error } = await supabase.from('app_users').update({
      name: user.name,
      phone: user.phone,
      password: user.password, // In case we allow editing
      avatar_url: user.avatarUrl,
      monthly_goal: user.monthlyGoal,
      is_manual_goal: user.isManualGoal,
      working_days_config: user.workingDaysConfig
    }).eq('id', user.id).select().single();

    if (error) throw error;
    return mapUserFromDB(data);
  },

  deleteUser: async (userId: string) => {
    const { error } = await supabase.from('app_users').delete().eq('id', userId);
    if (error) throw error;
  },

  // Deals
  fetchDeals: async (): Promise<Deal[]> => {
    const { data, error } = await supabase.from('deals').select('*');
    if (error) throw error;
    return data.map(mapDealFromDB);
  },

  createDeal: async (deal: Omit<Deal, 'id'>) => {
    const { data, error } = await supabase.from('deals').insert({
      user_id: deal.userId,
      customer_name: deal.customerName,
      customer_phone: deal.customerPhone,
      amount: deal.amount,
      date: deal.date,
      status: deal.status
    }).select().single();

    if (error) throw error;
    return mapDealFromDB(data);
  },

  updateDeal: async (deal: Deal) => {
    const { data, error } = await supabase.from('deals').update({
      customer_name: deal.customerName,
      customer_phone: deal.customerPhone,
      amount: deal.amount,
      status: deal.status
      // We generally don't update user_id or date, but we could
    }).eq('id', deal.id).select().single();

    if (error) throw error;
    return mapDealFromDB(data);
  },

  deleteDeal: async (dealId: string) => {
    const { error } = await supabase.from('deals').delete().eq('id', dealId);
    if (error) throw error;
  },

  // Settings
  fetchSettings: async (): Promise<AdminConfig> => {
    const { data, error } = await supabase.from('app_settings').select('*').limit(1).single();
    if (error) {
      // If no settings exist, return default
      return {
        totalMonthlyGoal: 0,
        standardWorkingDays: [1, 2, 3, 4, 5, 6],
        companyName: 'SalesFlow'
      };
    }
    return mapSettingsFromDB(data);
  },

  updateSettings: async (config: AdminConfig) => {
    // Assuming ID 1 for settings row
    const { data, error } = await supabase.from('app_settings').upsert({
      id: 1,
      total_monthly_goal: config.totalMonthlyGoal,
      standard_working_days: config.standardWorkingDays,
      company_name: config.companyName,
      logo_url: config.logoUrl
    }).select().single();

    if (error) throw error;
    return mapSettingsFromDB(data);
  }
};