import React, { useState } from 'react';
import { FolderPlus, Pencil, Trash2 } from 'lucide-react';
import { TaskList } from '../../interfaces/tasks';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../ui/Dialog';
import { useCreateList, useDeleteList, useUpdateList } from '../../hooks/useLists';
import { useToast } from '../ui/Toast';

interface SelectedListDisplayComponentProps {
    lists: TaskList[];
    selectedListId: string | null;
    onSelectList: (listId: string | null) => void;
}

/**
 * Selector y administrador CRUD de listas de tareas.
 */
const SelectedListDisplayComponent: React.FC<SelectedListDisplayComponentProps> = ({
    lists,
    selectedListId,
    onSelectList,
}) => {
    const { toast } = useToast();
    const createList = useCreateList();
    const updateList = useUpdateList();
    const deleteList = useDeleteList();

    const [modalOpen, setModalOpen] = useState(false);
    const [editingList, setEditingList] = useState<TaskList | null>(null);
    const [listName, setListName] = useState('');
    const [listColor, setListColor] = useState('#2563EB');

    const openCreate = () => {
        setEditingList(null);
        setListName('');
        setListColor('#2563EB');
        setModalOpen(true);
    };

    const openEdit = (list: TaskList) => {
        setEditingList(list);
        setListName(list.name);
        setListColor(list.color || '#2563EB');
        setModalOpen(true);
    };

    const handleSaveList = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = listName.trim();
        if (!trimmed) return;

        try {
            if (editingList) {
                await updateList.mutateAsync({
                    id: editingList._id,
                    payload: { name: trimmed, color: listColor },
                });
                toast({ title: 'Lista actualizada', variant: 'success' });
            } else {
                const created = await createList.mutateAsync({ name: trimmed, color: listColor });
                onSelectList(created._id);
                toast({ title: 'Lista creada', variant: 'success' });
            }
            setModalOpen(false);
        } catch {
            toast({ title: 'No se pudo guardar la lista', variant: 'error' });
        }
    };

    const handleDeleteList = async (list: TaskList) => {
        try {
            await deleteList.mutateAsync(list._id);
            if (selectedListId === list._id) {
                onSelectList(null);
            }
            toast({ title: 'Lista eliminada', variant: 'success' });
        } catch {
            toast({ title: 'No se pudo eliminar la lista', variant: 'error' });
        }
    };

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => onSelectList(null)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            selectedListId === null
                                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                                : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                        }`}
                    >
                        Todas
                    </button>

                    {lists.map((list) => (
                        <div key={list._id} className="inline-flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => onSelectList(list._id)}
                                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                    selectedListId === list._id
                                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                                        : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                                }`}
                            >
                                <span
                                    className="h-2 w-2 rounded-full"
                                    style={{ backgroundColor: list.color || '#2563EB' }}
                                />
                                <span>{list.name}</span>
                            </button>
                            {selectedListId === list._id && (
                                <>
                                    <button
                                        type="button"
                                        aria-label={`Editar lista ${list.name}`}
                                        onClick={() => openEdit(list)}
                                        className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
                                    >
                                        <Pencil className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                        type="button"
                                        aria-label={`Eliminar lista ${list.name}`}
                                        onClick={() => handleDeleteList(list)}
                                        className="rounded p-1 text-[var(--text-muted)] hover:bg-red-50 hover:text-[var(--status-danger)] cursor-pointer"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </>
                            )}
                        </div>
                    ))}
                </div>

                <Button variant="outline" size="sm" onClick={openCreate}>
                    <FolderPlus className="h-4 w-4" />
                    <span>Nueva lista</span>
                </Button>
            </div>

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent>
                    <DialogTitle>{editingList ? 'Editar lista' : 'Nueva lista'}</DialogTitle>
                    <DialogDescription className="mt-1">
                        Organiza tus tareas agrupándolas en listas temáticas.
                    </DialogDescription>
                    <form onSubmit={handleSaveList} className="mt-4 space-y-4">
                        <Input
                            label="Nombre"
                            placeholder="Trabajo, Hogar, Compras..."
                            value={listName}
                            onChange={(e) => setListName(e.target.value)}
                            required
                        />
                        <div className="flex items-center gap-3">
                            <label htmlFor="list-color-input" className="text-xs font-medium text-[var(--text-secondary)]">
                                Color
                            </label>
                            <input
                                id="list-color-input"
                                type="color"
                                value={listColor}
                                onChange={(e) => setListColor(e.target.value)}
                                className="h-8 w-12 cursor-pointer rounded border border-[var(--border-default)] bg-transparent p-0.5"
                            />
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={createList.isPending || updateList.isPending}>
                                Guardar
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default SelectedListDisplayComponent;
