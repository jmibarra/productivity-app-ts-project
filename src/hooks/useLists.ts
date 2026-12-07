import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    CreateFolderPayload,
    CreateListPayload,
    listFoldersService,
    ReorderListItem,
    taskListsService,
    UpdateFolderPayload,
    UpdateListPayload,
} from '../services/taskListsServices';

export const LISTS_QUERY_KEY = ['lists'] as const;
export const LIST_FOLDERS_QUERY_KEY = ['list-folders'] as const;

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

export const useReorderLists = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (items: ReorderListItem[]) => taskListsService.reorder(items),
        onSuccess: (updatedLists) => {
            queryClient.setQueryData(LISTS_QUERY_KEY, updatedLists);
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

export const useListFolders = () => {
    return useQuery({
        queryKey: LIST_FOLDERS_QUERY_KEY,
        queryFn: () => listFoldersService.getAll(),
    });
};

export const useCreateListFolder = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (payload: CreateFolderPayload) => listFoldersService.create(payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: LIST_FOLDERS_QUERY_KEY });
        },
    });
};

export const useUpdateListFolder = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: UpdateFolderPayload }) =>
            listFoldersService.update(id, payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: LIST_FOLDERS_QUERY_KEY });
        },
    });
};

export const useDeleteListFolder = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => listFoldersService.remove(id),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: LIST_FOLDERS_QUERY_KEY });
            void queryClient.invalidateQueries({ queryKey: LISTS_QUERY_KEY });
        },
    });
};
