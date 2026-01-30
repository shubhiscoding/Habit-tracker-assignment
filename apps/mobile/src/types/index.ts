export interface User {
  id: string;
  email: string;
  name: string;
  createdAt?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface HabitStats {
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  completedToday: boolean;
  recentCompletions?: { date: string; completed: boolean }[];
}

export interface Habit {
  id: string;
  name: string;
  description?: string;
  color: string;
  isActive: boolean;
  createdAt: string;
  stats?: HabitStats;
}

export interface TodayHabit {
  habitId: string;
  habitName: string;
  description?: string;
  color: string;
  completed: boolean;
  completedAt: string | null;
  currentStreak: number;
}

export interface TodayStatus {
  date: string;
  habits: TodayHabit[];
  summary: {
    total: number;
    completed: number;
    pending: number;
    completionRate: number;
  };
}

export interface OverviewStats {
  totalHabits: number;
  todayProgress: {
    completed: number;
    total: number;
    rate: number;
  };
  weekProgress: {
    completedDays: number;
    totalDays: number;
    rate: number;
  };
  bestStreak: {
    habitId: string;
    habitName: string;
    streak: number;
  } | null;
  habits: {
    habitId: string;
    habitName: string;
    color: string;
    currentStreak: number;
    completedToday: boolean;
  }[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown[];
  };
  message?: string;
}
