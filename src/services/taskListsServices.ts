import { apiClient } from './apiClient';
import { TaskList } from '../interfaces/tasks';

export interface CreateListPayload {
    name: string;
    icon?: string;
    color?: string;
}

export interface UpdateListPayload {
    name?: string;
    icon?: string;
    color?: string;
    order?: number;
}

export const taskListsService = {
    getAll: async (): Promise<TaskList[]> => {
        const { data } = await apiClient.get<TaskList[]>('/lists');
        return data;
    },
    create: async (payload: CreateListPayload): Promise<TaskList> => {
        const { data } = await apiClient.post<TaskList>('/lists', payload);
        return data;
    },
    update: async (id: string, payload: UpdateListPayload): Promise<TaskList> => {
        const { data } = await apiClient.patch<TaskList>(`/lists/${id}`, payload);
        return data;
    },
    remove: async (id: string): Promise<void> => {
        await apiClient.delete(`/lists/${id}`);
    },
};
