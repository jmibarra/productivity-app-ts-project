import { apiClient } from './apiClient';
import { ListFolder, TaskList } from '../interfaces/tasks';

export interface CreateListPayload {
    name: string;
    icon?: string;
    color?: string;
    folder?: string | null;
}

export interface UpdateListPayload {
    name?: string;
    icon?: string;
    color?: string;
    order?: number;
    folder?: string | null;
}

export interface ReorderListItem {
    id: string;
    order: number;
    folder: string | null;
}

export interface CreateFolderPayload {
    name: string;
    color?: string;
}

export interface UpdateFolderPayload {
    name?: string;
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
    reorder: async (items: ReorderListItem[]): Promise<TaskList[]> => {
        const { data } = await apiClient.put<TaskList[]>('/lists/reorder', { items });
        return data;
    },
    remove: async (id: string): Promise<void> => {
        await apiClient.delete(`/lists/${id}`);
    },
};

export const listFoldersService = {
    getAll: async (): Promise<ListFolder[]> => {
        const { data } = await apiClient.get<ListFolder[]>('/list-folders');
        return data;
    },
    create: async (payload: CreateFolderPayload): Promise<ListFolder> => {
        const { data } = await apiClient.post<ListFolder>('/list-folders', payload);
        return data;
    },
    update: async (id: string, payload: UpdateFolderPayload): Promise<ListFolder> => {
        const { data } = await apiClient.patch<ListFolder>(`/list-folders/${id}`, payload);
        return data;
    },
    remove: async (id: string): Promise<void> => {
        await apiClient.delete(`/list-folders/${id}`);
    },
};
