import { apiClient } from './apiClient';
import { Task, TasksResponse } from '../interfaces/tasks';

export interface TasksQueryParams {
    page?: number;
    limit?: number;
    sortBy?: 'createdAt' | 'updatedAt' | 'dueDate' | 'priority' | 'title' | 'completed';
    sortDirection?: 'asc' | 'desc';
    listId?: string | null;
}

export interface CreateTaskPayload {
    title: string;
    description?: string;
    completed?: boolean;
    color?: string;
    dueDate?: string | null;
    priority?: number;
    list?: string | null;
    labels?: string[];
}

export type UpdateTaskPayload = Partial<CreateTaskPayload>;

export const tasksService = {
    getAll: async (params: TasksQueryParams = {}): Promise<TasksResponse> => {
        const { page = 1, limit = 10, sortBy = 'createdAt', sortDirection = 'desc', listId } = params;
        const endpoint = listId ? `/tasks/list/${listId}` : '/tasks';
        const { data } = await apiClient.get<TasksResponse>(endpoint, {
            params: { page, limit, sortBy, sortDirection },
        });
        return data;
    },
    getById: async (id: string): Promise<Task> => {
        const { data } = await apiClient.get<Task>(`/tasks/${id}`);
        return data;
    },
    create: async (payload: CreateTaskPayload): Promise<Task> => {
        const { data } = await apiClient.post<Task>('/tasks', payload);
        return data;
    },
    update: async (id: string, payload: UpdateTaskPayload): Promise<Task> => {
        const { data } = await apiClient.patch<Task>(`/tasks/${id}`, payload);
        return data;
    },
    remove: async (id: string): Promise<void> => {
        await apiClient.delete(`/tasks/${id}`);
    },
};
