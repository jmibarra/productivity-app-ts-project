import { beforeEach, describe, expect, it, vi } from 'vitest';
import { format } from 'date-fns';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Tasks from '../components/tasks/Tasks';
import { listFoldersService, taskListsService } from '../services/taskListsServices';
import { tasksService } from '../services/tasksServices';
import { renderWithProviders } from './testUtils';

vi.mock('../services/taskListsServices', () => ({
    taskListsService: {
        getAll: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        reorder: vi.fn(),
        remove: vi.fn(),
    },
    listFoldersService: {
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
        vi.mocked(listFoldersService.getAll).mockResolvedValue([]);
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
                    list: null,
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
                    list: null,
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
            list: null,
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

    it('muestra árbol lateral con carpetas, permite crear carpeta y mover listas por drag-and-drop', async () => {
        vi.mocked(listFoldersService.getAll).mockResolvedValue([
            { _id: 'f1', name: 'Proyectos', order: 1, creator: 'u1', color: '#475569' },
        ]);
        vi.mocked(listFoldersService.create).mockResolvedValue({
            _id: 'f2',
            name: 'Hogar',
            order: 2,
            creator: 'u1',
            color: '#475569',
        });
        vi.mocked(taskListsService.getAll).mockResolvedValue([
            { _id: 'l1', name: 'Frontend', order: 0, creator: 'u1', color: '#2563EB', folder: null },
        ]);
        vi.mocked(taskListsService.reorder).mockResolvedValue([
            { _id: 'l1', name: 'Frontend', order: 0, creator: 'u1', color: '#2563EB', folder: 'f1' },
        ]);
        vi.mocked(tasksService.getAll).mockResolvedValue({ tasks: [], count: 0 });

        const user = userEvent.setup();
        renderWithProviders(<Tasks />);

        expect(await screen.findByText('Proyectos')).toBeInTheDocument();
        expect(screen.getByText('Frontend')).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Nueva carpeta' }));
        await user.type(screen.getByLabelText('Nombre de la carpeta'), 'Hogar');
        await user.click(screen.getByRole('button', { name: 'Guardar carpeta' }));

        await waitFor(() => {
            expect(listFoldersService.create).toHaveBeenCalledWith({
                name: 'Hogar',
                color: '#475569',
            });
        });

        const draggableList = screen.getByLabelText('Arrastrar lista Frontend');
        const targetFolder = screen.getByLabelText('Carpeta Proyectos');

        fireEvent.dragStart(draggableList);
        fireEvent.drop(targetFolder);

        await waitFor(() => {
            expect(taskListsService.reorder).toHaveBeenCalledWith([
                { id: 'l1', order: 0, folder: 'f1' },
            ]);
        });
    });

    it('muestra solo tareas sin lista en Bandeja de entrada, filtra por Hoy y permite arrastrar una tarea a una lista', async () => {
        const todayKey = format(new Date(), 'yyyy-MM-dd');

        vi.mocked(listFoldersService.getAll).mockResolvedValue([]);
        vi.mocked(taskListsService.getAll).mockResolvedValue([
            { _id: 'l1', name: 'Trabajo', order: 0, creator: 'u1', color: '#2563EB' },
        ]);
        vi.mocked(tasksService.getAll).mockResolvedValue({
            tasks: [
                {
                    _id: 't-inbox',
                    title: 'Captura rápida',
                    completed: false,
                    dueDate: `${todayKey}T00:00:00.000Z`,
                    creator: 'u1',
                    list: null,
                },
                {
                    _id: 't-assigned',
                    title: 'Ya asignada',
                    completed: false,
                    creator: 'u1',
                    list: 'l1',
                },
            ],
            count: 2,
        });
        vi.mocked(tasksService.update).mockResolvedValue({
            _id: 't-inbox',
            title: 'Captura rápida',
            completed: false,
            dueDate: `${todayKey}T00:00:00.000Z`,
            creator: 'u1',
            list: 'l1',
        });

        const user = userEvent.setup();
        renderWithProviders(<Tasks />);

        expect(await screen.findByText('Bandeja de entrada')).toBeInTheDocument();
        expect(screen.getByText('Hoy')).toBeInTheDocument();
        expect(screen.getByText('Mañana')).toBeInTheDocument();
        expect(screen.getByText('Próximos 7 días')).toBeInTheDocument();

        // Bandeja de entrada solo muestra tareas sin lista
        expect(await screen.findByText('Captura rápida')).toBeInTheDocument();
        expect(screen.queryByText('Ya asignada')).not.toBeInTheDocument();

        // Arrastrar tarea de Bandeja de entrada hacia la lista Trabajo
        const draggableTask = screen.getByLabelText('Arrastrar tarea Captura rápida');
        const targetList = screen.getByLabelText('Arrastrar lista Trabajo');
        fireEvent.dragStart(draggableTask);
        fireEvent.drop(targetList);

        await waitFor(() => {
            expect(tasksService.update).toHaveBeenCalledWith('t-inbox', { list: 'l1' });
        });

        await user.click(screen.getByRole('button', { name: /Hoy/i }));
        expect(screen.getByText('Captura rápida')).toBeInTheDocument();
    });
});
