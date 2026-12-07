import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Tasks from '../components/tasks/Tasks';
import { taskListsService } from '../services/taskListsServices';
import { tasksService } from '../services/tasksServices';
import { renderWithProviders } from './testUtils';

vi.mock('../services/taskListsServices', () => ({
    taskListsService: {
        getAll: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        remove: vi.fn(),
    },
}));

vi.mock('../services/tasksServices', () => ({
    tasksService: {
        getAll: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        remove: vi.fn(),
    },
}));

describe('Tasks & Lists Flow', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('lista tareas, crea tarea rápida y elimina una tarea', async () => {
        vi.mocked(taskListsService.getAll).mockResolvedValue([
            { _id: 'l1', name: 'Trabajo', order: 1, creator: 'u1', color: '#2563EB' },
        ]);
        vi.mocked(tasksService.getAll).mockResolvedValue({
            tasks: [
                {
                    _id: 't1',
                    title: 'Revisar diseño',
                    completed: false,
                    priority: 3,
                    creator: 'u1',
                    list: 'l1',
                },
            ],
            count: 1,
        });
        vi.mocked(tasksService.create).mockResolvedValue({
            _id: 't2',
            title: 'Nueva tarea rápida',
            completed: false,
            creator: 'u1',
        });
        vi.mocked(tasksService.remove).mockResolvedValue();

        const user = userEvent.setup();
        renderWithProviders(<Tasks />);

        expect(await screen.findByText('Revisar diseño')).toBeInTheDocument();
        expect(screen.getByLabelText('Prioridad Alta')).toBeInTheDocument();

        await user.type(screen.getByLabelText('Agregar tarea rápida'), 'Nueva tarea rápida');
        await user.click(screen.getByRole('button', { name: 'Agregar' }));

        await waitFor(() => {
            expect(tasksService.create).toHaveBeenCalledWith({
                title: 'Nueva tarea rápida',
                completed: false,
                list: undefined,
            });
        });

        await user.click(screen.getByLabelText('Eliminar tarea Revisar diseño'));
        await waitFor(() => {
            expect(tasksService.remove).toHaveBeenCalledWith('t1');
        });
    });

    it('permite seleccionar prioridad mediante iconos al editar una tarea', async () => {
        vi.mocked(taskListsService.getAll).mockResolvedValue([
            { _id: 'l1', name: 'Trabajo', order: 1, creator: 'u1', color: '#2563EB' },
        ]);
        vi.mocked(tasksService.getAll).mockResolvedValue({
            tasks: [
                {
                    _id: 't1',
                    title: 'Revisar diseño',
                    completed: false,
                    priority: 3,
                    creator: 'u1',
                    list: 'l1',
                },
            ],
            count: 1,
        });
        vi.mocked(tasksService.update).mockResolvedValue({
            _id: 't1',
            title: 'Revisar diseño',
            completed: false,
            priority: 1,
            creator: 'u1',
            list: 'l1',
        });

        const user = userEvent.setup();
        renderWithProviders(<Tasks />);

        await user.click(await screen.findByText('Revisar diseño'));
        await user.click(screen.getByRole('radio', { name: 'Prioridad Baja' }));
        await user.click(screen.getByRole('button', { name: 'Guardar tarea' }));

        await waitFor(() => {
            expect(tasksService.update).toHaveBeenCalledWith(
                't1',
                expect.objectContaining({
                    priority: 1,
                })
            );
        });
    });
});
