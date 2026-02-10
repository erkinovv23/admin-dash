import { User, UserRole, Deal, AdminConfig } from './types';

// Mock Users
export const MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Sarah Connor',
    phone: '+998901234567',
    password: 'password123',
    role: UserRole.SALES_MANAGER,
    avatarUrl: 'https://picsum.photos/100/100',
    monthlyGoal: 650000000, 
    isManualGoal: false,
    workingDaysConfig: { type: 'STANDARD', customDays: [] }
  },
  {
    id: 'u2',
    name: 'John Wick',
    phone: '+998909876543',
    password: 'password123',
    role: UserRole.SALES_MANAGER,
    avatarUrl: 'https://picsum.photos/101/101',
    monthlyGoal: 650000000,
    isManualGoal: false,
    workingDaysConfig: { type: 'STANDARD', customDays: [] }
  },
  {
    id: 'u3',
    name: 'Ellen Ripley',
    phone: '+998905554433',
    password: 'password123',
    role: UserRole.SALES_MANAGER,
    avatarUrl: 'https://picsum.photos/103/103',
    monthlyGoal: 650000000,
    isManualGoal: false,
    workingDaysConfig: { type: 'STANDARD', customDays: [] }
  }
];

export const MOCK_ADMIN_CONFIG: AdminConfig = {
  totalMonthlyGoal: 1950000000, 
  standardWorkingDays: [1, 2, 3, 4, 5, 6],
  companyName: 'SalesFlow',
};

// Helper to generate mock deals
const generateMockDeals = (): Deal[] => {
  const deals: Deal[] = [];
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  
  // Generate data for the last 30 days
  for (let i = 0; i < 30; i++) {
    const date = new Date(year, month, now.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    // Random deals per day per user
    MOCK_USERS.forEach(user => {
      const count = Math.floor(Math.random() * 3); // 0-2 deals per day
      for(let d=0; d<count; d++) {
        const isWon = Math.random() > 0.5;
        deals.push({
          id: `deal-${i}-${user.id}-${d}`,
          userId: user.id,
          customerName: `Customer ${Math.floor(Math.random() * 1000)}`,
          amount: (Math.floor(Math.random() * 2000) + 500) * 12800, // Amount
          date: dateStr,
          status: isWon ? 'WON' : 'LEAD'
        });
      }
    });
  }
  
  return deals;
};

export const MOCK_DEALS = generateMockDeals();