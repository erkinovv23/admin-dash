import { Language } from '../types';

export const TRANSLATIONS = {
  UZ: {
    dashboard: 'Boshqaruv Paneli',
    adminPanel: 'Admin Paneli',
    exit: 'Chiqish',
    month: 'Oy',
    week: 'Hafta',
    day: 'Kun',
    monthly: 'Oylik',
    weekly: 'Haftalik',
    daily: 'Kunlik',
    
    // Metrics
    officeTotalRevenue: 'Ofis Umumiy Tushumi',
    leads: 'Lidlar',
    deals: 'Bitimlar',
    conversion: 'Konversiya',
    totalReceived: 'Jami Qabul Qilingan',
    closedWon: 'Muvaffaqiyatli',
    teamAverage: 'Jamoa O‘rtacha',
    completed: 'Bajarildi',
    remaining: 'Qoldi',
    goal: 'Maqsad',
    
    // Leaderboard
    managerLeaderboard: 'Menejerlar Reytingi',
    sortedByRevenue: 'Tushum bo‘yicha saralangan',
    salesManager: 'Menejer',
    
    // Admin
    goalsManagement: 'Maqsadlar',
    userManagement: 'Foydalanuvchilar',
    totalMonthlyGoal: 'Umumiy Oylik Maqsad',
    totalGoalDesc: 'Bu summa barcha menejerlar orasida taqsimlanadi.',
    individualAllocations: 'Individual Taqsimot',
    remainingAllocation: 'Taqsimlanmagan',
    manager: 'Menejer',
    distributionType: 'Turi',
    manualOverride: 'Qo‘lda',
    autoCalculated: 'Avto',
    standardSchedule: 'Standart Jadval',
    standardScheduleDesc: '"Standart" rejadagi menejerlar uchun ish kunlari.',
    selectedDaysNote: 'Belgilangan kunlar ushbu standart rejadan foydalanayotgan barcha menejerlar uchun ish kuni hisoblanadi.',
    salesTeam: 'Savdo Jamoasi',
    addManager: 'Menejer Qo‘shish',
    contact: 'Aloqa',
    scheduleMode: 'Jadval',
    actions: 'Amallar',
    standard: 'Standart',
    individual: 'Individual',
    daysWeek: 'kun / hafta',
    editSchedule: 'Jadvalni Tahrirlash',
    editScheduleTitle: 'Jadvalni Tahrirlash',
    saveCustomSchedule: 'Saqlash',
    resetToStandard: 'Standartga Qaytarish',
    selectWorkingDays: 'Ish kunlarini tanlang',
    
    // Settings
    settings: 'Sozlamalar',
    settingsDesc: 'Kompaniya ma‘lumotlari va logotipini sozlash',
    companyName: 'Kompaniya nomi',
    logo: 'Logo',
    uploadLogo: 'Logoni yuklash',
    removeLogo: 'Logoni o‘chirish',
    recommendedSize: 'Tavsiya etilgan o‘lcham: 256x256 piksel, maks 2MB',
    
    // Modals
    addNewManager: 'Yangi Menejer',
    fullName: 'Ism',
    phoneNumber: 'Telefon',
    createManager: 'Yaratish',
    deleteManager: 'Menejerni O‘chirish',
    deleteManagerQuestion: 'Menejerni o‘chirishni tasdiqlaysizmi?',
    deleteManagerDesc: 'Ushbu harakatni ortga qaytarib bo‘lmaydi. Menejer va uning ma‘lumotlari o‘chiriladi.',
    deleteConfirm: 'O‘chirish',
    cancel: 'Bekor qilish',
    deleteDesc: 'Ushbu menejerni o‘chirmoqchimisiz?',
    
    // Login
    adminLogin: 'Kirish',
    accessDashboard: 'Kirish',
    password: 'Parol',
    invalidCredentials: "Telefon raqam yoki parol noto‘g‘ri",
    
    // Manager Dashboard
    myPerformance: 'Mening Natijalarim',
    leadManagement: 'Lidlarni Boshqarish',
    addLead: 'Lid Qo‘shish',
    customerName: 'Mijoz Ismi',
    amount: 'Summa',
    status: 'Holat',
    date: 'Sana',
    statusWon: 'Yutildi',
    statusLead: 'Jarayonda',
    statusLost: 'Yo‘qotildi',
    noDeals: 'Hozircha bitimlar yo‘q',
    saveDeal: 'Saqlash',
    edit: 'Tahrirlash',
    delete: 'O‘chirish',
    
    // Calendar
    mon: 'Dush',
    tue: 'Sesh',
    wed: 'Chor',
    thu: 'Pay',
    fri: 'Juma',
    sat: 'Shan',
    sun: 'Yak',
    
    // Goals - Shortened
    dailyGoal: 'Kunlik',
    weeklyGoal: 'Haftalik',
    monthlyGoal: 'Oylik',
    achieved: 'Bajarildi',
  },
  RU: {
    dashboard: 'Панель управления',
    adminPanel: 'Админ панель',
    exit: 'Выход',
    month: 'Месяц',
    week: 'Неделя',
    day: 'День',
    monthly: 'Ежемесячно',
    weekly: 'Еженедельно',
    daily: 'Ежедневно',
    
    // Metrics
    officeTotalRevenue: 'Общая выручка офиса',
    leads: 'Лиды',
    deals: 'Сделки',
    conversion: 'Конверсия',
    totalReceived: 'Всего получено',
    closedWon: 'Закрыто успешно',
    teamAverage: 'Среднее по команде',
    completed: 'Выполнено',
    remaining: 'Осталось',
    goal: 'Цель',
    
    // Leaderboard
    managerLeaderboard: 'Рейтинг менеджеров',
    sortedByRevenue: 'Сортировка по выручке',
    salesManager: 'Менеджер',
    
    // Admin
    goalsManagement: 'Цели',
    userManagement: 'Пользователи',
    totalMonthlyGoal: 'Общая цель на месяц',
    totalGoalDesc: 'Сумма распределяется между всеми менеджерами.',
    individualAllocations: 'Распределение',
    remainingAllocation: 'Нераспределено',
    manager: 'Менеджер',
    distributionType: 'Тип',
    manualOverride: 'Вручную',
    autoCalculated: 'Авто',
    standardSchedule: 'Стандартный график',
    standardScheduleDesc: 'Рабочие дни для стандартного плана.',
    selectedDaysNote: 'Выбранные дни считаются рабочими для всех менеджеров, использующих этот стандартный график.',
    salesTeam: 'Команда продаж',
    addManager: 'Добавить',
    contact: 'Контакты',
    scheduleMode: 'График',
    actions: 'Действия',
    standard: 'Стандарт',
    individual: 'Индив.',
    daysWeek: 'дн. / нед.',
    editSchedule: 'Изменить',
    editScheduleTitle: 'Редактирование графика',
    saveCustomSchedule: 'Сохранить',
    resetToStandard: 'Сброс',
    selectWorkingDays: 'Выберите рабочие дни',
    
    // Settings
    settings: 'Настройки',
    settingsDesc: 'Настройка данных компании и логотипа',
    companyName: 'Название компании',
    logo: 'Логотип',
    uploadLogo: 'Загрузить логотип',
    removeLogo: 'Удалить логотип',
    recommendedSize: 'Рекомендуемый размер: 256x256 пикселей, макс 2MB',
    kommoIntegration: 'Интеграция Kommo (amoCRM)',
    kommoDesc: 'Введите ключи API для синхронизации данных CRM.',
    subdomain: 'Субдомен',
    clientId: 'Integration ID (Client ID)',
    clientSecret: 'Secret Key (Client Secret)',
    redirectUri: 'Redirect URI',
    connect: 'Подключить',
    connected: 'Подключено',
    disconnect: 'Отключить',
    
    // Modals
    addNewManager: 'Новый менеджер',
    fullName: 'Имя',
    phoneNumber: 'Телефон',
    createManager: 'Создать',
    deleteManager: 'Удалить менеджера',
    deleteManagerQuestion: 'Подтверждаете удаление менеджера?',
    deleteManagerDesc: 'Это действие необратимо. Менеджер и его данные будут удалены.',
    deleteConfirm: 'Удалить',
    cancel: 'Отмена',
    deleteDesc: 'Вы уверены, что хотите удалить?',
    
    // Login
    adminLogin: 'Вход',
    accessDashboard: 'Войти',
    password: 'Пароль',
    invalidCredentials: 'Неверный номер телефона или пароль',
    
    // Manager Dashboard
    myPerformance: 'Мои результаты',
    leadManagement: 'Управление лидами',
    addLead: 'Добавить лид',
    customerName: 'Имя клиента',
    amount: 'Сумма',
    status: 'Статус',
    date: 'Дата',
    statusWon: 'Выигран',
    statusLead: 'В работе',
    statusLost: 'Проигран',
    noDeals: 'Пока нет сделок',
    saveDeal: 'Сохранить',
    edit: 'Редактировать',
    delete: 'Удалить',
    
    // Calendar
    mon: 'Пн',
    tue: 'Вт',
    wed: 'Ср',
    thu: 'Чт',
    fri: 'Пт',
    sat: 'Сб',
    sun: 'Вс',
    
    // Goals - Shortened
    dailyGoal: 'День',
    weeklyGoal: 'Неделя',
    monthlyGoal: 'Месяц',
    achieved: 'Выполнено',
  }
};

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('uz-UZ', { 
    style: 'currency', 
    currency: 'UZS', 
    maximumFractionDigits: 0 
  }).format(amount);
};

export const formatCompactCurrency = (amount: number) => {
  const val = new Intl.NumberFormat('en-US', {
    notation: "compact",
    maximumFractionDigits: 1
  }).format(amount);
  return `UZS ${val}`;
};

export const t = (key: keyof typeof TRANSLATIONS['UZ'], lang: Language) => {
  return TRANSLATIONS[lang][key] || key;
};