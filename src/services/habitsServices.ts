import { apiClient } from './apiClient';
import { Habit, HabitFrequency, HabitGoal, HabitRecord, HabitsResponse } from '../interfaces/habits';

export interface CreateHabitPayload {
    name: string;
    description?: string;
    icon: string;
    goal: HabitGoal;
    frequency: HabitFrequency;
}

export type UpdateHabitPayload = Partial<CreateHabitPayload>;

export interface CreateHabitRecordPayload {
    date: string;
    progress: {
        completed: boolean;
        amount?: number | null;
    };
    notes?: string;
}

export type UpdateHabitRecordPayload = Partial<CreateHabitRecordPayload>;

export const habitsService = {
    getAll: async (page = 1, limit = 50): Promise<HabitsResponse> => {
        const { data } = await apiClient.get<HabitsResponse>('/habits', {
            params: { page, limit },
        });
        return data;
    },
    create: async (payload: CreateHabitPayload): Promise<Habit> => {
        const { data } = await apiClient.post<Habit>('/habits', payload);
        return data;
    },
    update: async (id: string, payload: UpdateHabitPayload): Promise<Habit> => {
        const { data } = await apiClient.patch<Habit>(`/habits/${id}`, payload);
        return data;
    },
    remove: async (id: string): Promise<void> => {
        await apiClient.delete(`/habits/${id}`);
    },
    getRecordsRange: async (habitId: string, startDate: string, endDate: string): Promise<HabitRecord[]> => {
        const { data } = await apiClient.get<HabitRecord[]>(
            `/habit/${habitId}/habit-records/range/${startDate}/${endDate}`
        );
        return data;
    },
    createRecord: async (habitId: string, payload: CreateHabitRecordPayload): Promise<HabitRecord> => {
        const { data } = await apiClient.post<HabitRecord>(`/habit/${habitId}/habit-records`, payload);
        return data;
    },
    updateRecord: async (
        habitId: string,
        habitRecordId: string,
        payload: UpdateHabitRecordPayload
    ): Promise<HabitRecord> => {
        const { data } = await apiClient.patch<HabitRecord>(
            `/habit/${habitId}/habit-records/${habitRecordId}`,
            payload
        );
        return data;
    },
};
