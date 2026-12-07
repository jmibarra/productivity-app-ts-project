import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

/**
 * Campo de entrada estándar alineado a los tokens visuales.
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className = '', label, error, id, ...props }, ref) => {
        const inputId = id || props.name;
        return (
            <div className="flex flex-col gap-1.5 w-full">
                {label && (
                    <label htmlFor={inputId} className="text-xs font-medium text-[var(--text-secondary)]">
                        {label}
                    </label>
                )}
                <input
                    id={inputId}
                    ref={ref}
                    className={`h-10 w-full rounded-[var(--radius-sm)] border bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] ${
                        error ? 'border-[var(--status-danger)]' : 'border-[var(--border-default)]'
                    } ${className}`}
                    {...props}
                />
                {error && <span className="text-xs text-[var(--status-danger)]">{error}</span>}
            </div>
        );
    }
);

Input.displayName = 'Input';
