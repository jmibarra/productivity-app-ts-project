import React from 'react';
import { CalendarCheck2, Pencil, Trash2 } from 'lucide-react';
import { Habit } from '../../interfaces/habits';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';

interface HabitsListProps {
    habits: Habit[];
    selectedHabitId: string | null;
    onSelectHabit: (habit: Habit) => void;
    onEditHabit: (habit: Habit) => void;
    onDeleteHabit: (habitId: string) => void;
}

/**
 * Listado de hábitos con selección activa y acciones de edición/eliminación.
 */
const HabitsList: React.FC<HabitsListProps> = ({
    habits,
    selectedHabitId,
    onSelectHabit,
    onEditHabit,
    onDeleteHabit,
}) => {
    if (habits.length === 0) {
        return (
            <EmptyState
                icon={<CalendarCheck2 className="h-10 w-10" />}
                title="No tienes hábitos configurados"
                description="Crea tu primer hábito para registrar tu progreso diario."
            />
        );
    }

    return (
        <div className="space-y-2.5">
            {habits.map((habit) => {
                const isSelected = habit._id === selectedHabitId;
                return (
                    <div
                        key={habit._id}
                        className={`flex items-center justify-between gap-3 rounded-[var(--radius-md)] border p-4 transition-colors ${
                            isSelected
                                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                                : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-slate-300'
                        }`}
                    >
                        <button
                            type="button"
                            onClick={() => onSelectHabit(habit)}
                            className="flex min-w-0 flex-1 flex-col text-left cursor-pointer"
                        >
                            <div className="flex items-center gap-2">
                                <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                                    {habit.name}
                                </span>
                                <Badge variant="default">{habit.frequency.type}</Badge>
                            </div>
                            {habit.description && (
                                <span className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                                    {habit.description}
                                </span>
                            )}
                        </button>

                        <div className="flex shrink-0 items-center gap-1">
                            <button
                                type="button"
                                aria-label={`Editar hábito ${habit.name}`}
                                onClick={() => onEditHabit(habit)}
                                className="rounded p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                            >
                                <Pencil className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                aria-label={`Eliminar hábito ${habit.name}`}
                                onClick={() => onDeleteHabit(habit._id)}
                                className="rounded p-1.5 text-[var(--text-secondary)] hover:bg-red-50 hover:text-[var(--status-danger)] cursor-pointer"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default HabitsList;
