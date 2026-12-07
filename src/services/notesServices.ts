import { apiClient } from './apiClient';
import { Note, NotesResponse } from '../interfaces/notes';

export interface CreateNotePayload {
    title: string;
    content: string;
    favorite?: boolean;
    color: string;
    date?: string | null;
    labels?: string[];
}

export type UpdateNotePayload = Partial<CreateNotePayload>;

export const notesService = {
    getAll: async (page = 1, limit = 50): Promise<NotesResponse> => {
        const { data } = await apiClient.get<NotesResponse>('/notes', {
            params: { page, limit },
        });
        return data;
    },
    create: async (payload: CreateNotePayload): Promise<Note> => {
        const { data } = await apiClient.post<Note>('/notes', payload);
        return data;
    },
    update: async (id: string, payload: UpdateNotePayload): Promise<Note> => {
        const { data } = await apiClient.patch<Note>(`/notes/${id}`, payload);
        return data;
    },
    remove: async (id: string): Promise<void> => {
        await apiClient.delete(`/notes/${id}`);
    },
};
