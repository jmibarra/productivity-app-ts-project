import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Habit } from '../../../interfaces/habits';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../../ui/Dialog';
import { Input } from '../../ui/Input';
import { Button } from '../../ui/Button';

const habitFormSchema = z.object({
    name: z.string().trim().min(1, 'El nombre es obligatorio').max(120),
    description: z.string().max(1000).optional(),
    icon: z.string().trim().min(1, 'Selecciona un ícono'),
    goalType: z.enum(['daily', 'quantity']),
    goalTarget: z.coerce.number().positive('Debe ser mayor a 0'),
    frequencyType: z.enum(['daily', 'weekly', 'interval']),
});

export type HabitFormValues = z.infer<typeof habitFormSchema>;

const HABIT_ICONS = ['check', 'water', 'book', 'run', 'moon', 'heart'] as const;

interface CreateHabitModalProps {
    open: boolean;
    habit: Habit | null;
    isSubmitting: boolean;
    onClose: () => void;
    onSubmit: (values: HabitFormValues) => Promise<void>;
    onDelete?: () => Promise<void>;
}

/**
 * Modal de creación y edición de hábitos.
 */
const CreateHabitModal: React.FC<CreateHabitModalProps> = ({
    open,
    habit,
    isSubmitting,
    onClose,
    onSubmit,
    onDelete,
}) => {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<HabitFormValues>({
        resolver: zodResolver(habitFormSchema),
        defaultValues: {
            name: habit?.name ?? '',
            description: habit?.description ?? '',
            icon: habit?.icon ?? 'check',
            goalType: habit?.goal.type ?? 'daily',
            goalTarget: habit?.goal.target ?? 1,
            frequencyType: habit?.frequency.type ?? 'daily',
        },
    });

    useEffect(() => {
        if (open) {
            reset({
                name: habit?.name ?? '',
                description: habit?.description ?? '',
                icon: habit?.icon ?? 'check',
                goalType: habit?.goal.type ?? 'daily',
                goalTarget: habit?.goal.target ?? 1,
                frequencyType: habit?.frequency.type ?? 'daily',
            });
        }
    }, [open, habit, reset]);

    return (
        <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
            <DialogContent>
                <DialogTitle>{habit ? 'Editar hábito' : 'Nuevo hábito'}</DialogTitle>
                <DialogDescription className="mt-1">
                    Define la meta y frecuencia del hábito que quieres seguir.
                </DialogDescription>

                <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
                    <Input label="Nombre" placeholder="Meditar 10 minutos" error={errors.name?.message} {...register('name')} />
                    <Input label="Descripción" placeholder="Opcional..." {...register('description')} />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="habit-icon" className="text-xs font-medium text-[var(--text-secondary)]">
                                Ícono
                            </label>
                            <select
                                id="habit-icon"
                                className="h-10 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm"
                                {...register('icon')}
                            >
                                {HABIT_ICONS.map((iconName) => (
                                    <option key={iconName} value={iconName}>
                                        {iconName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="habit-goal-type" className="text-xs font-medium text-[var(--text-secondary)]">
                                Meta
                            </label>
                            <select
                                id="habit-goal-type"
                                className="h-10 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm"
                                {...register('goalType')}
                            >
                                <option value="daily">Diaria</option>
                                <option value="quantity">Cantidad</option>
                            </select>
                        </div>

                        <Input
                            label="Objetivo"
                            type="number"
                            min={1}
                            error={errors.goalTarget?.message}
                            {...register('goalTarget')}
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="habit-frequency" className="text-xs font-medium text-[var(--text-secondary)]">
                            Frecuencia
                        </label>
                        <select
                            id="habit-frequency"
                            className="h-10 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm"
                            {...register('frequencyType')}
                        >
                            <option value="daily">Todos los días</option>
                            <option value="weekly">Semanal</option>
                            <option value="interval">Por intervalo</option>
                        </select>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                        {habit && onDelete ? (
                            <Button type="button" variant="danger" size="sm" onClick={onDelete}>
                                Eliminar
                            </Button>
                        ) : (
                            <div />
                        )}
                        <div className="flex gap-2">
                            <Button type="button" variant="outline" onClick={onClose}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? 'Guardando...' : 'Guardar hábito'}
                            </Button>
                        </div>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default CreateHabitModal;
