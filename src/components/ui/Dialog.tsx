import React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

/**
 * Contenido modal accesible montado sobre Radix Dialog.
 */
export const DialogContent: React.FC<DialogPrimitive.DialogContentProps> = ({
    className = '',
    children,
    ...props
}) => (
    <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[1px]" />
        <DialogPrimitive.Content
            className={`fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 shadow-xl focus:outline-none max-h-[90vh] overflow-y-auto ${className}`}
            {...props}
        >
            {children}
            <DialogPrimitive.Close
                aria-label="Cerrar"
                className="absolute right-4 top-4 rounded-[var(--radius-sm)] p-1 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
                <X className="h-4 w-4" />
            </DialogPrimitive.Close>
        </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
);

export const DialogTitle: React.FC<DialogPrimitive.DialogTitleProps> = ({ className = '', ...props }) => (
    <DialogPrimitive.Title className={`text-lg font-semibold text-[var(--text-primary)] ${className}`} {...props} />
);

export const DialogDescription: React.FC<DialogPrimitive.DialogDescriptionProps> = ({
    className = '',
    ...props
}) => <DialogPrimitive.Description className={`text-sm text-[var(--text-secondary)] ${className}`} {...props} />;
