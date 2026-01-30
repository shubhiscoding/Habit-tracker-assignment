import api from './api';
import { ApiResponse, AuthResponse, User } from '../types';

export const authService = {
  async signup(
    email: string,
    password: string,
    name: string
  ): Promise<AuthResponse> {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/signup', {
      email,
      password,
      name,
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Signup failed');
    }

    return response.data.data;
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', {
      email,
      password,
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Login failed');
    }

    return response.data.data;
  },

  async getMe(): Promise<User> {
    const response = await api.get<ApiResponse<User>>('/auth/me');

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to get user');
    }

    return response.data.data;
  },
};
