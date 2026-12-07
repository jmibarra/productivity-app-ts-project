import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Task } from '../../interfaces/tasks';
import { TasksQueryParams } from '../../services/tasksServices';
import { useListFolders, useLists } from '../../hooks/useLists';
import { useCreateTask, useDeleteTask, useTasks, useUpdateTask } from '../../hooks/useTasks';
import ListsTreeSidebar from './ListsTreeSidebar';
import FilterAndSortComponent from './FilterAndSortComponent';
import TaskQuickInput from './TaskQuickInput';
import TaskList from './TaskList';
import TaskDetailViewModal from './modal/TaskDetailViewModal';
import { TaskFormValues } from './taskForm/schemas';
import { Button } from '../ui/Button';
import { Skeleton } from '../ui/Skeleton';
import { useToast } from '../ui/Toast';

const PAGE_SIZE = 10;

const Tasks: React.FC = () => {
    const { toast } = useToast();
    const [selectedListId, setSelectedListId] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [sortBy, setSortBy] = useState<NonNullable<TasksQueryParams['sortBy']>>('createdAt');
    const [sortDirection, setSortDirection] = useState<NonNullable<TasksQueryParams['sortDirection']>>('desc');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);

    const listsQuery = useLists();
    const foldersQuery = useListFolders();
    const tasksQuery = useTasks({ page, limit: PAGE_SIZE, sortBy, sortDirection, listId: selectedListId });
    const createTask = useCreateTask();
    const updateTask = useUpdateTask();
    const deleteTask = useDeleteTask();

    const lists = listsQuery.data ?? [];
    const folders = foldersQuery.data ?? [];
    const tasks = tasksQuery.data?.tasks ?? [];
    const totalCount = tasksQuery.data?.count ?? 0;
    const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

    const handleSelectList = (listId: string | null) => {
        setSelectedListId(listId);
        setPage(1);
    };

    const handleQuickCreate = async (title: string) => {
        try {
            await createTask.mutateAsync({
                title,
                completed: false,
                list: selectedListId ?? undefined,
            });
            toast({ title: 'Tarea creada', variant: 'success' });
        } catch {
            toast({ title: 'No se pudo crear la tarea', variant: 'error' });
        }
    };

    const handleToggleComplete = async (task: Task) => {
        try {
            await updateTask.mutateAsync({
                id: task._id,
                payload: { completed: !task.completed },
            });
        } catch {
            toast({ title: 'No se pudo actualizar el estado', variant: 'error' });
        }
    };

    const handleDeleteTask = async (taskId: string) => {
        try {
            await deleteTask.mutateAsync(taskId);
            toast({ title: 'Tarea eliminada', variant: 'success' });
            setModalOpen(false);
        } catch {
            toast({ title: 'No se pudo eliminar la tarea', variant: 'error' });
        }
    };

    const handleSaveModal = async (values: TaskFormValues) => {
        const payload = {
            title: values.title,
            description: values.description || undefined,
            completed: values.completed,
            dueDate: values.dueDate ? values.dueDate : null,
            priority: values.priority,
            list: values.list ? values.list : null,
        };

        try {
            if (editingTask) {
                await updateTask.mutateAsync({ id: editingTask._id, payload });
                toast({ title: 'Tarea actualizada', variant: 'success' });
            } else {
                await createTask.mutateAsync(payload);
                toast({ title: 'Tarea creada', variant: 'success' });
            }
            setModalOpen(false);
            setEditingTask(null);
        } catch {
            toast({ title: 'No se pudo guardar la tarea', variant: 'error' });
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[var(--text-primary)]">Tareas</h1>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                        Organiza tus listas, prioridades y fechas límite.
                    </p>
                </div>
                <Button
                    onClick={() => {
                        setEditingTask(null);
                        setModalOpen(true);
                    }}
                >
                    <Plus className="h-4 w-4" />
                    <span>Nueva tarea</span>
                </Button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-4 xl:col-span-3">
                    <ListsTreeSidebar
                        lists={lists}
                        folders={folders}
                        selectedListId={selectedListId}
                        onSelectList={handleSelectList}
                    />
                </div>

                <div className="space-y-4 lg:col-span-8 xl:col-span-9">
                    <div className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
                        <TaskQuickInput onCreateQuickTask={handleQuickCreate} isSubmitting={createTask.isPending} />
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <span className="text-xs text-[var(--text-muted)]">{totalCount} tareas en total</span>
                            <FilterAndSortComponent
                                sortBy={sortBy}
                                sortDirection={sortDirection}
                                onChangeSortBy={setSortBy}
                                onToggleDirection={() => setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
                            />
                        </div>
                    </div>

                    {tasksQuery.isLoading ? (
                        <div className="space-y-2.5">
                            <Skeleton className="h-14 w-full" />
                            <Skeleton className="h-14 w-full" />
                            <Skeleton className="h-14 w-full" />
                        </div>
                    ) : tasksQuery.isError ? (
                        <div
                            role="alert"
                            className="rounded-[var(--radius-md)] border border-red-200 bg-red-50 p-4 text-sm text-[var(--status-danger)]"
                        >
                            No se pudieron cargar las tareas. Intenta nuevamente.
                        </div>
                    ) : (
                        <TaskList
                            tasks={tasks}
                            lists={lists}
                            onToggleComplete={handleToggleComplete}
                            onSelectTask={(task) => {
                                setEditingTask(task);
                                setModalOpen(true);
                            }}
                            onDeleteTask={handleDeleteTask}
                        />
                    )}

                    {totalPages > 1 && (
                        <div className="flex items-center justify-between pt-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page <= 1}
                                onClick={() => setPage((p) => p - 1)}
                            >
                                Anterior
                            </Button>
                            <span className="text-xs text-[var(--text-secondary)]">
                                Página {page} de {totalPages}
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page >= totalPages}
                                onClick={() => setPage((p) => p + 1)}
                            >
                                Siguiente
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            <TaskDetailViewModal
                open={modalOpen}
                task={editingTask}
                defaultListId={selectedListId}
                lists={lists}
                isSubmitting={createTask.isPending || updateTask.isPending}
                onClose={() => {
                    setModalOpen(false);
                    setEditingTask(null);
                }}
                onSubmit={handleSaveModal}
                onDelete={editingTask ? () => handleDeleteTask(editingTask._id) : undefined}
            />
        </div>
    );
};

export default Tasks;
