import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    CreateHabitPayload,
    CreateHabitRecordPayload,
    habitsService,
    UpdateHabitPayload,
    UpdateHabitRecordPayload,
} from '../services/habitsServices';

export const HABITS_QUERY_KEY = ['habits'] as const;
export const HABIT_RECORDS_QUERY_KEY = ['habit-records'] as const;

export const useHabits = (page = 1, limit = 50) => {
    return useQuery({
        queryKey: [...HABITS_QUERY_KEY, page, limit],
        queryFn: () => habitsService.getAll(page, limit),
    });
};

export const useCreateHabit = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (payload: CreateHabitPayload) => habitsService.create(payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: HABITS_QUERY_KEY });
        },
    });
};

export const useUpdateHabit = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: UpdateHabitPayload }) => habitsService.update(id, payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: HABITS_QUERY_KEY });
        },
    });
};

export const useDeleteHabit = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => habitsService.remove(id),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: HABITS_QUERY_KEY });
            void queryClient.invalidateQueries({ queryKey: HABIT_RECORDS_QUERY_KEY });
        },
    });
};

export const useHabitRecordsRange = (habitId: string, startDate: string, endDate: string) => {
    return useQuery({
        queryKey: [...HABIT_RECORDS_QUERY_KEY, habitId, startDate, endDate],
        queryFn: () => habitsService.getRecordsRange(habitId, startDate, endDate),
        enabled: Boolean(habitId && startDate && endDate),
    });
};

export const useCreateHabitRecord = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ habitId, payload }: { habitId: string; payload: CreateHabitRecordPayload }) =>
            habitsService.createRecord(habitId, payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: HABIT_RECORDS_QUERY_KEY });
        },
    });
};

export const useUpdateHabitRecord = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({
            habitId,
            habitRecordId,
            payload,
        }: {
            habitId: string;
            habitRecordId: string;
            payload: UpdateHabitRecordPayload;
        }) => habitsService.updateRecord(habitId, habitRecordId, payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: HABIT_RECORDS_QUERY_KEY });
        },
    });
};
