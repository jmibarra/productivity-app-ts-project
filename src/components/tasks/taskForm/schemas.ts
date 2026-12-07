import { z } from 'zod';

export const taskFormSchema = z.object({
    title: z.string().trim().min(1, 'El título es obligatorio').max(200),
    description: z.string().max(5000).optional(),
    completed: z.boolean(),
    dueDate: z.string().optional(),
    priority: z.coerce.number().int().min(1).max(3).optional(),
    list: z.string().optional(),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;

export const listFormSchema = z.object({
    name: z.string().trim().min(1, 'El nombre de la lista es obligatorio').max(120),
    color: z.string().trim().optional(),
});

export type ListFormValues = z.infer<typeof listFormSchema>;
