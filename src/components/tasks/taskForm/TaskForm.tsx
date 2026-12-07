import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Task, TaskList } from '../../../interfaces/tasks';
import { TaskFormValues, taskFormSchema } from './schemas';
import { Input } from '../../ui/Input';
import { Button } from '../../ui/Button';

interface TaskFormProps {
    initialTask?: Task | null;
    defaultListId?: string | null;
    lists: TaskList[];
    isSubmitting: boolean;
    onSubmit: (values: TaskFormValues) => Promise<void>;
    onCancel: () => void;
    onDelete?: () => Promise<void>;
}

const toDateInputValue = (value?: string) => {
    if (!value) return '';
    return value.slice(0, 10);
};

/**
 * Formulario de creación y edición completa de tareas.
 */
const TaskForm: React.FC<TaskFormProps> = ({
    initialTask,
    defaultListId,
    lists,
    isSubmitting,
    onSubmit,
    onCancel,
    onDelete,
}) => {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<TaskFormValues>({
        resolver: zodResolver(taskFormSchema),
        defaultValues: {
            title: initialTask?.title ?? '',
            description: initialTask?.description ?? '',
            completed: initialTask?.completed ?? false,
            dueDate: toDateInputValue(initialTask?.dueDate),
            priority: initialTask?.priority ?? 2,
            list: initialTask?.list ?? defaultListId ?? '',
        },
    });

    useEffect(() => {
        reset({
            title: initialTask?.title ?? '',
            description: initialTask?.description ?? '',
            completed: initialTask?.completed ?? false,
            dueDate: toDateInputValue(initialTask?.dueDate),
            priority: initialTask?.priority ?? 2,
            list: initialTask?.list ?? defaultListId ?? '',
        });
    }, [initialTask, defaultListId, reset]);

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
                label="Título"
                placeholder="¿Qué necesitas hacer?"
                error={errors.title?.message}
                {...register('title')}
            />

            <div className="flex flex-col gap-1.5">
                <label htmlFor="task-description" className="text-xs font-medium text-[var(--text-secondary)]">
                    Descripción
                </label>
                <textarea
                    id="task-description"
                    rows={3}
                    placeholder="Detalles opcionales..."
                    className="w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                    {...register('description')}
                />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Input label="Fecha límite" type="date" {...register('dueDate')} />

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="task-priority" className="text-xs font-medium text-[var(--text-secondary)]">
                        Prioridad
                    </label>
                    <select
                        id="task-priority"
                        className="h-10 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm"
                        {...register('priority')}
                    >
                        <option value={1}>Baja</option>
                        <option value={2}>Media</option>
                        <option value={3}>Alta</option>
                    </select>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="task-list" className="text-xs font-medium text-[var(--text-secondary)]">
                        Lista
                    </label>
                    <select
                        id="task-list"
                        className="h-10 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm"
                        {...register('list')}
                    >
                        <option value="">Sin lista</option>
                        {lists.map((list) => (
                            <option key={list._id} value={list._id}>
                                {list.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <input type="checkbox" className="h-4 w-4 rounded" {...register('completed')} />
                <span>Marcar como completada</span>
            </label>

            <div className="flex items-center justify-between pt-2">
                {initialTask && onDelete ? (
                    <Button type="button" variant="danger" size="sm" onClick={onDelete}>
                        Eliminar
                    </Button>
                ) : (
                    <div />
                )}

                <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={onCancel}>
                        Cancelar
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Guardando...' : 'Guardar tarea'}
                    </Button>
                </div>
            </div>
        </form>
    );
};

export default TaskForm;
