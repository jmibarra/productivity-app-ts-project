import React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';

export const Tabs = TabsPrimitive.Root;

export const TabsList: React.FC<TabsPrimitive.TabsListProps> = ({ className = '', ...props }) => (
    <TabsPrimitive.List
        className={`inline-flex items-center gap-1 rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-1 ${className}`}
        {...props}
    />
);

export const TabsTrigger: React.FC<TabsPrimitive.TabsTriggerProps> = ({ className = '', ...props }) => (
    <TabsPrimitive.Trigger
        className={`rounded-[var(--radius-sm)] px-3 py-1.5 text-sm font-medium text-[var(--text-secondary)] transition-colors data-[state=active]:bg-[var(--bg-surface)] data-[state=active]:text-[var(--text-primary)] data-[state=active]:shadow-xs cursor-pointer ${className}`}
        {...props}
    />
);

export const TabsContent: React.FC<TabsPrimitive.TabsContentProps> = ({ className = '', ...props }) => (
    <TabsPrimitive.Content className={`mt-3 focus:outline-none ${className}`} {...props} />
);
