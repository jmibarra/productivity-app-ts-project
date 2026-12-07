import { beforeEach, describe, expect, it, vi } from 'vitest';
import { format } from 'date-fns';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Habits from '../components/habits/Habits';
import { habitsService } from '../services/habitsServices';
import { renderWithProviders } from './testUtils';

vi.mock('../services/habitsServices', () => ({
    habitsService: {
        getAll: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        remove: vi.fn(),
        getRecordsRange: vi.fn(),
        createRecord: vi.fn(),
        updateRecord: vi.fn(),
    },
}));

describe('Habits & HabitRecords Flow', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('muestra hábitos con métricas calculadas y permite registrar cumplimiento del día', async () => {
        const todayKey = format(new Date(), 'yyyy-MM-dd');

        vi.mocked(habitsService.getAll).mockResolvedValue({
            habits: [
                {
                    _id: 'h1',
                    creator: 'u1',
                    name: 'Leer 20 páginas',
                    icon: 'book',
                    goal: { type: 'daily', target: 1 },
                    frequency: { type: 'daily' },
                },
            ],
            count: 1,
        });
        vi.mocked(habitsService.getRecordsRange).mockResolvedValue([]);
        vi.mocked(habitsService.createRecord).mockResolvedValue({
            _id: 'r1',
            habit_id: 'h1',
            date: todayKey,
            progress: { completed: true, amount: 1 },
        });

        const user = userEvent.setup();
        renderWithProviders(<Habits />);

        expect(await screen.findByRole('heading', { name: 'Leer 20 páginas' })).toBeInTheDocument();
        expect(screen.getByText('0 días')).toBeInTheDocument();

        await user.click(screen.getByLabelText(`Registrar ${todayKey}`));

        await waitFor(() => {
            expect(habitsService.createRecord).toHaveBeenCalledWith('h1', {
                date: todayKey,
                progress: { completed: true, amount: 1 },
            });
        });
    });

    it('permite cambiar a la vista anual estilo heatmap y registrar cumplimiento del día', async () => {
        const todayKey = format(new Date(), 'yyyy-MM-dd');

        vi.mocked(habitsService.getAll).mockResolvedValue({
            habits: [
                {
                    _id: 'h1',
                    creator: 'u1',
                    name: 'Leer 20 páginas',
                    icon: 'book',
                    goal: { type: 'daily', target: 1 },
                    frequency: { type: 'daily' },
                },
            ],
            count: 1,
        });
        vi.mocked(habitsService.getRecordsRange).mockResolvedValue([]);
        vi.mocked(habitsService.createRecord).mockResolvedValue({
            _id: 'r1',
            habit_id: 'h1',
            date: todayKey,
            progress: { completed: true, amount: 1 },
        });

        const user = userEvent.setup();
        renderWithProviders(<Habits />);

        expect(await screen.findByRole('heading', { name: 'Leer 20 páginas' })).toBeInTheDocument();

        await user.click(screen.getByRole('tab', { name: 'Año' }));

        expect(screen.getByText('Menos')).toBeInTheDocument();
        expect(screen.getByText('Más')).toBeInTheDocument();
        expect(screen.getByText(/0 días completados en el último año/)).toBeInTheDocument();

        await user.click(screen.getByLabelText(`Registrar anual ${todayKey}`));

        await waitFor(() => {
            expect(habitsService.createRecord).toHaveBeenCalledWith('h1', {
                date: todayKey,
                progress: { completed: true, amount: 1 },
            });
        });
    });
});
