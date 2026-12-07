import React from 'react';

type BadgeVariant = 'default' | 'accent' | 'success' | 'warning' | 'danger';

const badgeVariants: Record<BadgeVariant, string> = {
    default: 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-default)]',
    accent: 'bg-[var(--accent-soft)] text-[var(--accent-primary)] border-blue-200',
    success: 'bg-green-50 text-[var(--status-success)] border-green-200',
    warning: 'bg-amber-50 text-[var(--status-warning)] border-amber-200',
    danger: 'bg-red-50 text-[var(--status-danger)] border-red-200',
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: BadgeVariant;
}

export const Badge: React.FC<BadgeProps> = ({ className = '', variant = 'default', ...props }) => (
    <span
        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeVariants[variant]} ${className}`}
        {...props}
    />
);
