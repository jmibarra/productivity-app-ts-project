import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CreateTaskPayload, TasksQueryParams, tasksService, UpdateTaskPayload } from '../services/tasksServices';

export const TASKS_QUERY_KEY = ['tasks'] as const;

export const useTasks = (params: TasksQueryParams) => {
    return useQuery({
        queryKey: [...TASKS_QUERY_KEY, params],
        queryFn: () => tasksService.getAll(params),
    });
};

export const useCreateTask = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (payload: CreateTaskPayload) => tasksService.create(payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: TASKS_QUERY_KEY });
        },
    });
};

export const useUpdateTask = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: UpdateTaskPayload }) => tasksService.update(id, payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: TASKS_QUERY_KEY });
        },
    });
};

export const useDeleteTask = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => tasksService.remove(id),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: TASKS_QUERY_KEY });
        },
    });
};
