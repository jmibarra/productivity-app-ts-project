import React, { createContext, useCallback, useContext, useState } from 'react';
import * as ToastPrimitive from '@radix-ui/react-toast';
import { X } from 'lucide-react';

type ToastVariant = 'default' | 'success' | 'error';

interface ToastItem {
    id: number;
    title: string;
    description?: string;
    variant: ToastVariant;
}

interface ToastContextValue {
    toast: (options: { title: string; description?: string; variant?: ToastVariant }) => void;
}

const ToastContext = createContext<ToastContextValue>({
    toast: () => {},
});

/**
 * Hook para disparar notificaciones breves desde cualquier componente.
 */
export const useToast = () => useContext(ToastContext);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [items, setItems] = useState<ToastItem[]>([]);

    const toast = useCallback(
        ({ title, description, variant = 'default' }: { title: string; description?: string; variant?: ToastVariant }) => {
            const id = Date.now() + Math.floor(Math.random() * 1000);
            setItems((prev) => [...prev, { id, title, description, variant }]);
        },
        []
    );

    const removeToast = (id: number) => {
        setItems((prev) => prev.filter((item) => item.id !== id));
    };

    return (
        <ToastContext.Provider value={{ toast }}>
            <ToastPrimitive.Provider swipeDirection="right" duration={3500}>
                {children}
                {items.map((item) => {
                    const borderClass =
                        item.variant === 'error'
                            ? 'border-[var(--status-danger)]'
                            : item.variant === 'success'
                            ? 'border-[var(--status-success)]'
                            : 'border-[var(--border-default)]';

                    return (
                        <ToastPrimitive.Root
                            key={item.id}
                            open
                            onOpenChange={(open) => {
                                if (!open) removeToast(item.id);
                            }}
                            className={`flex items-start justify-between gap-3 rounded-[var(--radius-md)] border ${borderClass} bg-[var(--bg-surface)] p-4 shadow-lg`}
                        >
                            <div className="flex flex-col gap-0.5">
                                <ToastPrimitive.Title className="text-sm font-semibold text-[var(--text-primary)]">
                                    {item.title}
                                </ToastPrimitive.Title>
                                {item.description && (
                                    <ToastPrimitive.Description className="text-xs text-[var(--text-secondary)]">
                                        {item.description}
                                    </ToastPrimitive.Description>
                                )}
                            </div>
                            <ToastPrimitive.Close
                                aria-label="Cerrar notificación"
                                className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
                            >
                                <X className="h-4 w-4" />
                            </ToastPrimitive.Close>
                        </ToastPrimitive.Root>
                    );
                })}
                <ToastPrimitive.Viewport className="fixed bottom-4 right-4 z-50 flex w-80 max-w-[92vw] flex-col gap-2 outline-none" />
            </ToastPrimitive.Provider>
        </ToastContext.Provider>
    );
};

/**
 * Componente marcador mantenido por compatibilidad con el árbol de App.
 */
export const Toaster: React.FC = () => null;
