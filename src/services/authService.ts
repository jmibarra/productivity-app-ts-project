import { apiClient } from './apiClient';
import { User } from '../interfaces';

export interface LoginPayload {
    email: string;
    password: string;
}

export interface RegisterPayload {
    email: string;
    password: string;
    username?: string;
    fullName?: string;
}

export interface UpdateUserPayload {
    username?: string;
    fullName?: string;
}

export const authService = {
    register: async (payload: RegisterPayload): Promise<User> => {
        const { data } = await apiClient.post<{ user: User }>('/auth/register', payload);
        return data.user;
    },
    login: async (payload: LoginPayload): Promise<User> => {
        const { data } = await apiClient.post<{ user: User }>('/auth/login', payload);
        return data.user;
    },
    logout: async (): Promise<void> => {
        await apiClient.post('/auth/logout');
    },
    getMe: async (): Promise<User> => {
        const { data } = await apiClient.get<{ user: User }>('/auth/me');
        return data.user;
    },
    updateUser: async (userId: string, payload: UpdateUserPayload): Promise<User> => {
        const { data } = await apiClient.patch<{ user: User }>(`/users/${userId}`, payload);
        return data.user;
    },
    deleteUser: async (userId: string): Promise<void> => {
        await apiClient.delete(`/users/${userId}`);
    },
};
