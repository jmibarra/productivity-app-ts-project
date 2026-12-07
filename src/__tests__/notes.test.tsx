import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Notes from '../components/notes/Notes';
import { notesService } from '../services/notesServices';
import { renderWithProviders } from './testUtils';

vi.mock('../services/notesServices', () => ({
    notesService: {
        getAll: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        remove: vi.fn(),
    },
}));

describe('Notes Markdown Flow', () => {
    it('renderiza notas en Markdown, crea una nota nueva con vista previa y elimina', async () => {
        vi.mocked(notesService.getAll).mockResolvedValue({
            notes: [
                {
                    _id: 'n1',
                    title: 'Bitácora',
                    content: '**Importante**',
                    favorite: false,
                    color: '#FEF9C3',
                    date: '2026-12-20T00:00:00.000Z',
                    creator: 'u1',
                },
            ],
            count: 1,
        });
        vi.mocked(notesService.create).mockResolvedValue({
            _id: 'n2',
            title: 'Plan semanal',
            content: '- Objetivo 1',
            favorite: false,
            color: '#DBEAFE',
            date: '2026-12-25T00:00:00.000Z',
            creator: 'u1',
        });
        vi.mocked(notesService.remove).mockResolvedValue();

        const user = userEvent.setup();
        renderWithProviders(<Notes />);

        expect(await screen.findByText('Bitácora')).toBeInTheDocument();
        expect(screen.getByText('Importante').tagName).toBe('STRONG');
        expect(screen.getByText('20 dic 2026')).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Nueva nota' }));
        await user.type(screen.getByLabelText('Título'), 'Plan semanal');
        await user.type(screen.getByLabelText('Fecha'), '2026-12-25');
        await user.type(screen.getByPlaceholderText('Escribe en Markdown...'), '- Objetivo 1');

        await user.click(screen.getByRole('tab', { name: 'Vista previa' }));
        expect(await screen.findByText('Objetivo 1')).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Guardar nota' }));
        await waitFor(() => {
            expect(notesService.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    title: 'Plan semanal',
                    content: '- Objetivo 1',
                    date: '2026-12-25',
                })
            );
        });

        await user.click(screen.getByLabelText('Eliminar nota Bitácora'));
        await waitFor(() => {
            expect(notesService.remove).toHaveBeenCalledWith('n1');
        });
    });
});
