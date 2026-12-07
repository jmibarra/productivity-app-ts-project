import React from 'react';
import { ArrowDown, Flag, Flame, LucideIcon } from 'lucide-react';

export type TaskPriorityValue = 1 | 2 | 3;

export interface TaskPriorityConfig {
    value: TaskPriorityValue;
    label: string;
    icon: LucideIcon;
    color: string;
    bgColor: string;
    borderColor: string;
}

export const TASK_PRIORITIES: readonly TaskPriorityConfig[] = [
    {
        value: 1,
        label: 'Baja',
        icon: ArrowDown,
        color: '#2563EB',
        bgColor: '#EFF6FF',
        borderColor: '#BFDBFE',
    },
    {
        value: 2,
        label: 'Media',
        icon: Flag,
        color: '#D97706',
        bgColor: '#FFFBEB',
        borderColor: '#FDE68A',
    },
    {
        value: 3,
        label: 'Alta',
        icon: Flame,
        color: '#DC2626',
        bgColor: '#FEF2F2',
        borderColor: '#FECACA',
    },
] as const;

/**
 * Obtiene la configuración visual de ícono y colores para una prioridad numérica (1-3).
 */
export const getTaskPriorityConfig = (priority?: number): TaskPriorityConfig | undefined => {
    if (priority === undefined || priority === null) return undefined;
    return TASK_PRIORITIES.find((item) => item.value === Number(priority));
};

interface TaskPriorityBadgeProps {
    priority?: number;
    showLabel?: boolean;
}

/**
 * Insignia compacta con el ícono y color representativo de la prioridad de la tarea.
 */
export const TaskPriorityBadge: React.FC<TaskPriorityBadgeProps> = ({ priority, showLabel = false }) => {
    const config = getTaskPriorityConfig(priority);
    if (!config) return null;

    const IconComponent = config.icon;

    return (
        <span
            title={`Prioridad ${config.label}`}
            aria-label={`Prioridad ${config.label}`}
            style={{
                color: config.color,
                backgroundColor: config.bgColor,
                borderColor: config.borderColor,
            }}
            className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border px-1.5 py-1 text-xs font-medium"
        >
            <IconComponent className="h-3.5 w-3.5" aria-hidden="true" />
            {showLabel && <span>{config.label}</span>}
        </span>
    );
};

interface TaskPrioritySelectorProps {
    value?: number;
    onChange: (value: TaskPriorityValue) => void;
}

/**
 * Selector visual de prioridad basado en iconos para formularios de tareas.
 */
export const TaskPrioritySelector: React.FC<TaskPrioritySelectorProps> = ({ value = 2, onChange }) => {
    const normalizedValue = Number(value);

    return (
        <div role="radiogroup" aria-label="Selector de prioridad" className="grid grid-cols-3 gap-2">
            {TASK_PRIORITIES.map((item) => {
                const IconComponent = item.icon;
                const isSelected = normalizedValue === item.value;

                return (
                    <button
                        key={item.value}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        aria-label={`Prioridad ${item.label}`}
                        title={`Prioridad ${item.label}`}
                        onClick={() => onChange(item.value)}
                        style={
                            isSelected
                                ? {
                                      color: item.color,
                                      backgroundColor: item.bgColor,
                                      borderColor: item.color,
                                  }
                                : undefined
                        }
                        className={`flex flex-col items-center justify-center gap-1 rounded-[var(--radius-sm)] border py-1.5 transition-colors cursor-pointer ${
                            isSelected
                                ? 'font-semibold'
                                : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                        }`}
                    >
                        <IconComponent
                            className="h-4 w-4"
                            style={{ color: isSelected ? item.color : undefined }}
                            aria-hidden="true"
                        />
                        <span className="text-[11px] leading-none">{item.label}</span>
                    </button>
                );
            })}
        </div>
    );
};
