import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CreateListPayload, taskListsService, UpdateListPayload } from '../services/taskListsServices';

export const LISTS_QUERY_KEY = ['lists'] as const;

export const useLists = () => {
    return useQuery({
        queryKey: LISTS_QUERY_KEY,
        queryFn: () => taskListsService.getAll(),
    });
};

export const useCreateList = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (payload: CreateListPayload) => taskListsService.create(payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: LISTS_QUERY_KEY });
        },
    });
};

export const useUpdateList = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: UpdateListPayload }) =>
            taskListsService.update(id, payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: LISTS_QUERY_KEY });
        },
    });
};

export const useDeleteList = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => taskListsService.remove(id),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: LISTS_QUERY_KEY });
            void queryClient.invalidateQueries({ queryKey: ['tasks'] });
        },
    });
};
