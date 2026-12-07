import React from 'react';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';

export const DropdownMenu = DropdownMenuPrimitive.Root;
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;

export const DropdownMenuContent: React.FC<DropdownMenuPrimitive.DropdownMenuContentProps> = ({
    className = '',
    sideOffset = 6,
    ...props
}) => (
    <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
            sideOffset={sideOffset}
            className={`z-50 min-w-[180px] rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1 shadow-lg ${className}`}
            {...props}
        />
    </DropdownMenuPrimitive.Portal>
);

export const DropdownMenuItem: React.FC<DropdownMenuPrimitive.DropdownMenuItemProps> = ({
    className = '',
    ...props
}) => (
    <DropdownMenuPrimitive.Item
        className={`flex cursor-pointer select-none items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none hover:bg-[var(--bg-subtle)] focus:bg-[var(--bg-subtle)] ${className}`}
        {...props}
    />
);
