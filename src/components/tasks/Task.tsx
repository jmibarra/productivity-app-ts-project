import React from 'react';
import { format, isValid, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar, GripVertical, Trash2 } from 'lucide-react';
import { Task as TaskModel, TaskList } from '../../interfaces/tasks';
import { Checkbox } from '../ui/Checkbox';
import { Badge } from '../ui/Badge';
import { TaskPriorityBadge } from './TaskPriorityControl';

interface TaskProps {
    task: TaskModel;
    list?: TaskList;
    onToggleComplete: (task: TaskModel) => void;
    onSelect: (task: TaskModel) => void;
    onDelete: (taskId: string) => void;
    onDragStartTask?: (task: TaskModel) => void;
    onDragEndTask?: () => void;
}

const formatDueDate = (value?: string) => {
    if (!value) return null;
    const parsed = parseISO(value);
    if (!isValid(parsed)) return null;
    return format(parsed, 'd MMM', { locale: es });
};

/**
 * Tarjeta individual de tarea con estado, prioridad, fecha y acciones.
 */
const Task: React.FC<TaskProps> = ({
    task,
    list,
    onToggleComplete,
    onSelect,
    onDelete,
    onDragStartTask,
    onDragEndTask,
}) => {
    const formattedDate = formatDueDate(task.dueDate);

    return (
        <div
            draggable
            aria-label={`Arrastrar tarea ${task.title}`}
            onDragStart={(e) => {
                onDragStartTask?.(task);
                try {
                    e.dataTransfer?.setData('application/x-task-id', task._id);
                } catch {
                    // Ignora entornos de prueba sin dataTransfer completo
                }
            }}
            onDragEnd={() => onDragEndTask?.()}
            className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-3 transition-colors hover:border-slate-300"
        >
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <GripVertical
                    className="h-4 w-4 shrink-0 cursor-grab text-[var(--text-muted)]"
                    aria-hidden="true"
                />
                <Checkbox
                    checked={task.completed}
                    onCheckedChange={() => onToggleComplete(task)}
                    aria-label={`Marcar ${task.title}`}
                />
                <button
                    type="button"
                    onClick={() => onSelect(task)}
                    className="flex min-w-0 flex-1 flex-col text-left cursor-pointer"
                >
                    <span
                        className={`truncate text-sm font-medium ${
                            task.completed
                                ? 'text-[var(--text-muted)] line-through'
                                : 'text-[var(--text-primary)]'
                        }`}
                    >
                        {task.title}
                    </span>
                    {task.description && (
                        <span className="truncate text-xs text-[var(--text-secondary)]">{task.description}</span>
                    )}
                </button>
            </div>

            <div className="flex shrink-0 items-center gap-2">
                {list && <Badge variant="accent">{list.name}</Badge>}
                <TaskPriorityBadge priority={task.priority} />
                {formattedDate && (
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                        <Calendar className="h-3.5 w-3.5" />
                        {formattedDate}
                    </span>
                )}
                <button
                    type="button"
                    aria-label={`Eliminar tarea ${task.title}`}
                    onClick={() => onDelete(task._id)}
                    className="rounded-[var(--radius-sm)] p-1.5 text-[var(--text-muted)] hover:bg-red-50 hover:text-[var(--status-danger)] cursor-pointer"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
};

export default Task;
