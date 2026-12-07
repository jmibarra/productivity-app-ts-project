import React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;

/**
 * Panel deslizante lateral para navegación en pantallas móviles.
 */
export const SheetContent: React.FC<DialogPrimitive.DialogContentProps> = ({
    className = '',
    children,
    ...props
}) => (
    <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-slate-950/40" />
        <DialogPrimitive.Content
            className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[var(--border-default)] bg-[var(--bg-surface)] p-4 shadow-xl focus:outline-none ${className}`}
            {...props}
        >
            <DialogPrimitive.Close
                aria-label="Cerrar menú"
                className="self-end rounded-[var(--radius-sm)] p-1 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
            >
                <X className="h-4 w-4" />
            </DialogPrimitive.Close>
            {children}
        </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
);
