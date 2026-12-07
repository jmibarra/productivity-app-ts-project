import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CreateNotePayload, notesService, UpdateNotePayload } from '../services/notesServices';

export const NOTES_QUERY_KEY = ['notes'] as const;

export const useNotes = (page = 1, limit = 50) => {
    return useQuery({
        queryKey: [...NOTES_QUERY_KEY, page, limit],
        queryFn: () => notesService.getAll(page, limit),
    });
};

export const useCreateNote = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (payload: CreateNotePayload) => notesService.create(payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: NOTES_QUERY_KEY });
        },
    });
};

export const useUpdateNote = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: UpdateNotePayload }) => notesService.update(id, payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: NOTES_QUERY_KEY });
        },
    });
};

export const useDeleteNote = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => notesService.remove(id),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: NOTES_QUERY_KEY });
        },
    });
};
