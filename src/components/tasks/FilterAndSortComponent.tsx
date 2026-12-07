import React from 'react';
import { ArrowUpDown } from 'lucide-react';
import { TasksQueryParams } from '../../services/tasksServices';

interface FilterAndSortComponentProps {
    sortBy: NonNullable<TasksQueryParams['sortBy']>;
    sortDirection: NonNullable<TasksQueryParams['sortDirection']>;
    onChangeSortBy: (sortBy: NonNullable<TasksQueryParams['sortBy']>) => void;
    onToggleDirection: () => void;
}

/**
 * Controles de ordenamiento y dirección para el listado de tareas.
 */
const FilterAndSortComponent: React.FC<FilterAndSortComponentProps> = ({
    sortBy,
    sortDirection,
    onChangeSortBy,
    onToggleDirection,
}) => {
    return (
        <div className="flex items-center gap-2">
            <label htmlFor="tasks-sort-select" className="text-xs font-medium text-[var(--text-secondary)]">
                Ordenar por
            </label>
            <select
                id="tasks-sort-select"
                value={sortBy}
                onChange={(e) => onChangeSortBy(e.target.value as NonNullable<TasksQueryParams['sortBy']>)}
                className="h-9 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
            >
                <option value="createdAt">Fecha de creación</option>
                <option value="dueDate">Vencimiento</option>
                <option value="priority">Prioridad</option>
                <option value="title">Título</option>
                <option value="completed">Estado</option>
            </select>
            <button
                type="button"
                onClick={onToggleDirection}
                className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                title="Cambiar dirección"
            >
                <ArrowUpDown className="h-3.5 w-3.5" />
                <span>{sortDirection === 'asc' ? 'Asc' : 'Desc'}</span>
            </button>
        </div>
    );
};

export default FilterAndSortComponent;
