import React from 'react';

interface EmptyStateProps {
    icon?: React.ReactNode;
    title: string;
    description?: string;
    action?: React.ReactNode;
}

/**
 * Estado vacío reutilizable para listados sin registros.
 */
export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => (
    <div className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-[var(--border-default)] bg-[var(--bg-surface)] px-6 py-12 text-center">
        {icon && <div className="mb-3 text-[var(--text-muted)]">{icon}</div>}
        <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
        {description && <p className="mt-1 max-w-sm text-sm text-[var(--text-secondary)]">{description}</p>}
        {action && <div className="mt-4">{action}</div>}
    </div>
);
