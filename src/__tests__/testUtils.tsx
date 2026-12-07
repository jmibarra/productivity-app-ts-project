import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, RenderOptions } from '@testing-library/react';
import { ToastProvider } from '../components/ui/Toast';

export const renderWithProviders = (
    ui: React.ReactElement,
    { route = '/' }: { route?: string } = {},
    options?: RenderOptions
) => {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
        },
    });

    return render(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter initialEntries={[route]}>
                <ToastProvider>{ui}</ToastProvider>
            </MemoryRouter>
        </QueryClientProvider>,
        options
    );
};
