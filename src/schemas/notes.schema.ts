import { z } from 'zod';
import { NOTE_PALETTE_COLORS } from '../interfaces/notes';

export const noteSchema = z.object({
    title: z.string().trim().min(1, 'El título es obligatorio').max(200),
    content: z.string().max(20000),
    favorite: z.boolean(),
    color: z.enum(NOTE_PALETTE_COLORS),
    date: z.string().optional(),
});

export type NoteFormValues = z.infer<typeof noteSchema>;
