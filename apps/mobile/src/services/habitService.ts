import api from './api';
import { ApiResponse, Habit, TodayStatus, OverviewStats } from '../types';

export const habitService = {
  async getHabits(): Promise<Habit[]> {
    const response = await api.get<ApiResponse<Habit[]> & { count: number }>('/habits');

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to get habits');
    }

    return response.data.data;
  },

  async getHabit(id: string): Promise<Habit> {
    const response = await api.get<ApiResponse<Habit>>(`/habits/${id}`);

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to get habit');
    }

    return response.data.data;
  },

  async createHabit(
    name: string,
    description?: string,
    color?: string
  ): Promise<Habit> {
    const response = await api.post<ApiResponse<Habit>>('/habits', {
      name,
      description,
      color,
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to create habit');
    }

    return response.data.data;
  },

  async deleteHabit(id: string): Promise<void> {
    const response = await api.delete<ApiResponse<null>>(`/habits/${id}`);

    if (!response.data.success) {
      throw new Error(response.data.error?.message || 'Failed to delete habit');
    }
  },

  async completeHabit(id: string, date?: string): Promise<void> {
    const response = await api.post<ApiResponse<unknown>>(`/habits/${id}/complete`, {
      date,
    });

    if (!response.data.success) {
      throw new Error(response.data.error?.message || 'Failed to complete habit');
    }
  },

  async uncompleteHabit(id: string, date?: string): Promise<void> {
    const params = date ? `?date=${date}` : '';
    const response = await api.delete<ApiResponse<null>>(
      `/habits/${id}/complete${params}`
    );

    if (!response.data.success) {
      throw new Error(response.data.error?.message || 'Failed to uncomplete habit');
    }
  },

  async getTodayStatus(): Promise<TodayStatus> {
    const response = await api.get<ApiResponse<TodayStatus>>('/stats/today');

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to get today status');
    }

    return response.data.data;
  },

  async getOverview(): Promise<OverviewStats> {
    const response = await api.get<ApiResponse<OverviewStats>>('/stats/overview');

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to get overview');
    }

    return response.data.data;
  },
};
