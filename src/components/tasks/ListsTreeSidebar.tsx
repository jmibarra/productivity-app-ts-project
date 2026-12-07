import React, { useMemo, useState } from 'react';
import {
    ChevronDown,
    ChevronRight,
    Folder,
    FolderOpen,
    FolderPlus,
    GripVertical,
    Inbox,
    Pencil,
    Plus,
    Trash2,
} from 'lucide-react';
import { ListFolder, TaskList } from '../../interfaces/tasks';
import { ReorderListItem } from '../../services/taskListsServices';
import {
    useCreateList,
    useCreateListFolder,
    useDeleteList,
    useDeleteListFolder,
    useReorderLists,
    useUpdateList,
    useUpdateListFolder,
} from '../../hooks/useLists';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../ui/Dialog';
import { useToast } from '../ui/Toast';

interface ListsTreeSidebarProps {
    lists: TaskList[];
    folders: ListFolder[];
    selectedListId: string | null;
    onSelectList: (listId: string | null) => void;
}

/**
 * Recalcula los índices de orden y carpeta destino al arrastrar una lista sobre otra o sobre una carpeta.
 */
const buildReorderedPayload = (
    allLists: TaskList[],
    draggedId: string,
    targetFolderId: string | null,
    beforeListId?: string
): ReorderListItem[] | null => {
    const sorted = [...allLists].sort((a, b) => a.order - b.order);
    const dragged = sorted.find((item) => item._id === draggedId);
    if (!dragged) return null;

    const remaining = sorted.filter((item) => item._id !== draggedId);
    const updatedDragged: TaskList = { ...dragged, folder: targetFolderId };

    let insertIndex = remaining.length;
    if (beforeListId) {
        const idx = remaining.findIndex((item) => item._id === beforeListId);
        if (idx >= 0) insertIndex = idx;
    } else {
        let lastIndexInFolder = -1;
        remaining.forEach((item, index) => {
            if ((item.folder ?? null) === targetFolderId) {
                lastIndexInFolder = index;
            }
        });
        if (lastIndexInFolder >= 0) {
            insertIndex = lastIndexInFolder + 1;
        }
    }

    const nextLists = [...remaining.slice(0, insertIndex), updatedDragged, ...remaining.slice(insertIndex)];

    return nextLists.map((item, idx) => ({
        id: item._id,
        order: idx,
        folder: item.folder ?? null,
    }));
};

/**
 * Barra lateral en forma de árbol para carpetas y listas arrastrables.
 */
const ListsTreeSidebar: React.FC<ListsTreeSidebarProps> = ({
    lists,
    folders,
    selectedListId,
    onSelectList,
}) => {
    const { toast } = useToast();
    const createList = useCreateList();
    const updateList = useUpdateList();
    const deleteList = useDeleteList();
    const reorderLists = useReorderLists();
    const createFolder = useCreateListFolder();
    const updateFolder = useUpdateListFolder();
    const deleteFolder = useDeleteListFolder();

    const [collapsedFolders, setCollapsedFolders] = useState<Record<string, boolean>>({});
    const [draggedListId, setDraggedListId] = useState<string | null>(null);
    const [dragOverKey, setDragOverKey] = useState<string | null>(null);

    // Estado de modal de lista
    const [listModalOpen, setListModalOpen] = useState(false);
    const [editingList, setEditingList] = useState<TaskList | null>(null);
    const [listName, setListName] = useState('');
    const [listColor, setListColor] = useState('#2563EB');
    const [listFolderId, setListFolderId] = useState<string>('');

    // Estado de modal de carpeta
    const [folderModalOpen, setFolderModalOpen] = useState(false);
    const [editingFolder, setEditingFolder] = useState<ListFolder | null>(null);
    const [folderName, setFolderName] = useState('');
    const [folderColor, setFolderColor] = useState('#475569');

    const sortedLists = useMemo(() => [...lists].sort((a, b) => a.order - b.order), [lists]);
    const sortedFolders = useMemo(() => [...folders].sort((a, b) => a.order - b.order), [folders]);

    const rootLists = useMemo(() => {
        const folderIds = new Set(sortedFolders.map((f) => f._id));
        return sortedLists.filter((list) => !list.folder || !folderIds.has(list.folder));
    }, [sortedLists, sortedFolders]);

    const listsByFolder = useMemo(() => {
        const map = new Map<string, TaskList[]>();
        for (const folder of sortedFolders) {
            map.set(folder._id, []);
        }
        for (const list of sortedLists) {
            if (list.folder && map.has(list.folder)) {
                map.get(list.folder)!.push(list);
            }
        }
        return map;
    }, [sortedFolders, sortedLists]);

    const openCreateFolder = () => {
        setEditingFolder(null);
        setFolderName('');
        setFolderColor('#475569');
        setFolderModalOpen(true);
    };

    const openEditFolder = (folder: ListFolder) => {
        setEditingFolder(folder);
        setFolderName(folder.name);
        setFolderColor(folder.color || '#475569');
        setFolderModalOpen(true);
    };

    const openCreateList = (defaultFolderId = '') => {
        setEditingList(null);
        setListName('');
        setListColor('#2563EB');
        setListFolderId(defaultFolderId);
        setListModalOpen(true);
    };

    const openEditList = (list: TaskList) => {
        setEditingList(list);
        setListName(list.name);
        setListColor(list.color || '#2563EB');
        setListFolderId(list.folder || '');
        setListModalOpen(true);
    };

    const handleSaveFolder = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = folderName.trim();
        if (!trimmed) return;

        try {
            if (editingFolder) {
                await updateFolder.mutateAsync({
                    id: editingFolder._id,
                    payload: { name: trimmed, color: folderColor },
                });
                toast({ title: 'Carpeta actualizada', variant: 'success' });
            } else {
                await createFolder.mutateAsync({ name: trimmed, color: folderColor });
                toast({ title: 'Carpeta creada', variant: 'success' });
            }
            setFolderModalOpen(false);
        } catch {
            toast({ title: 'No se pudo guardar la carpeta', variant: 'error' });
        }
    };

    const handleDeleteFolder = async (folder: ListFolder) => {
        try {
            await deleteFolder.mutateAsync(folder._id);
            toast({ title: 'Carpeta eliminada', variant: 'success' });
        } catch {
            toast({ title: 'No se pudo eliminar la carpeta', variant: 'error' });
        }
    };

    const handleSaveList = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = listName.trim();
        if (!trimmed) return;

        const targetFolder = listFolderId ? listFolderId : null;

        try {
            if (editingList) {
                await updateList.mutateAsync({
                    id: editingList._id,
                    payload: { name: trimmed, color: listColor, folder: targetFolder },
                });
                toast({ title: 'Lista actualizada', variant: 'success' });
            } else {
                const created = await createList.mutateAsync({
                    name: trimmed,
                    color: listColor,
                    folder: targetFolder,
                });
                onSelectList(created._id);
                toast({ title: 'Lista creada', variant: 'success' });
            }
            setListModalOpen(false);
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

    const handleDropMove = async (targetFolderId: string | null, beforeListId?: string) => {
        if (!draggedListId || draggedListId === beforeListId) {
            setDraggedListId(null);
            setDragOverKey(null);
            return;
        }

        const payload = buildReorderedPayload(sortedLists, draggedListId, targetFolderId, beforeListId);
        setDraggedListId(null);
        setDragOverKey(null);

        if (!payload) return;

        try {
            await reorderLists.mutateAsync(payload);
            if (targetFolderId) {
                setCollapsedFolders((prev) => ({ ...prev, [targetFolderId]: false }));
            }
        } catch {
            toast({ title: 'No se pudo reordenar la lista', variant: 'error' });
        }
    };

    const renderListRow = (list: TaskList, indented = false) => {
        const isSelected = selectedListId === list._id;
        const dropKey = `list:${list._id}`;
        const isDropTarget = dragOverKey === dropKey && draggedListId !== list._id;

        return (
            <div
                key={list._id}
                draggable
                aria-label={`Arrastrar lista ${list.name}`}
                onDragStart={(e) => {
                    setDraggedListId(list._id);
                    try {
                        e.dataTransfer?.setData('text/plain', list._id);
                    } catch {
                        // Ignora entornos sin dataTransfer completo
                    }
                }}
                onDragEnd={() => {
                    setDraggedListId(null);
                    setDragOverKey(null);
                }}
                onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragOverKey(dropKey);
                }}
                onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    void handleDropMove(list.folder ?? null, list._id);
                }}
                className={`group flex items-center justify-between gap-1.5 rounded-[var(--radius-sm)] px-2 py-1.5 text-xs transition-colors ${
                    indented ? 'ml-4' : ''
                } ${
                    isDropTarget
                        ? 'bg-[var(--accent-soft)] ring-2 ring-[var(--accent-primary)]'
                        : isSelected
                        ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
            >
                <div className="flex min-w-0 flex-1 items-center gap-1.5">
                    <GripVertical
                        className="h-3.5 w-3.5 shrink-0 cursor-grab text-[var(--text-muted)]"
                        aria-hidden="true"
                    />
                    <button
                        type="button"
                        onClick={() => onSelectList(list._id)}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
                    >
                        <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: list.color || '#2563EB' }}
                        />
                        <span className="truncate">{list.name}</span>
                    </button>
                </div>

                <div className="flex shrink-0 items-center gap-0.5 opacity-80 group-hover:opacity-100">
                    <button
                        type="button"
                        aria-label={`Editar lista ${list.name}`}
                        onClick={() => openEditList(list)}
                        className="rounded p-1 text-[var(--text-muted)] hover:bg-white/60 hover:text-[var(--text-primary)] cursor-pointer"
                    >
                        <Pencil className="h-3 w-3" />
                    </button>
                    <button
                        type="button"
                        aria-label={`Eliminar lista ${list.name}`}
                        onClick={() => handleDeleteList(list)}
                        className="rounded p-1 text-[var(--text-muted)] hover:bg-red-50 hover:text-[var(--status-danger)] cursor-pointer"
                    >
                        <Trash2 className="h-3 w-3" />
                    </button>
                </div>
            </div>
        );
    };

    return (
        <aside
            aria-label="Árbol de listas y carpetas"
            className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3.5"
        >
            <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Listas</h2>
                <div className="flex items-center gap-1">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label="Nueva carpeta"
                        title="Nueva carpeta"
                        onClick={openCreateFolder}
                    >
                        <FolderPlus className="h-3.5 w-3.5" />
                        <span className="text-xs">Carpeta</span>
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label="Nueva lista"
                        title="Nueva lista"
                        onClick={() => openCreateList('')}
                    >
                        <Plus className="h-3.5 w-3.5" />
                        <span className="text-xs">Lista</span>
                    </Button>
                </div>
            </div>

            <button
                type="button"
                onClick={() => onSelectList(null)}
                className={`mb-2 flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    selectedListId === null
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
            >
                <Inbox className="h-3.5 w-3.5" />
                <span>Todas</span>
            </button>

            <div className="space-y-1.5">
                {sortedFolders.map((folder) => {
                    const isCollapsed = Boolean(collapsedFolders[folder._id]);
                    const folderLists = listsByFolder.get(folder._id) ?? [];
                    const dropKey = `folder:${folder._id}`;
                    const isFolderDropTarget = dragOverKey === dropKey;

                    return (
                        <div
                            key={folder._id}
                            aria-label={`Carpeta ${folder.name}`}
                            onDragOver={(e) => {
                                e.preventDefault();
                                setDragOverKey(dropKey);
                            }}
                            onDragLeave={() => {
                                if (dragOverKey === dropKey) setDragOverKey(null);
                            }}
                            onDrop={(e) => {
                                e.preventDefault();
                                void handleDropMove(folder._id);
                            }}
                            className={`rounded-[var(--radius-md)] border p-1.5 transition-colors ${
                                isFolderDropTarget
                                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] ring-2 ring-[var(--accent-primary)]'
                                    : 'border-transparent bg-[var(--bg-subtle)]/50'
                            }`}
                        >
                            <div className="group flex items-center justify-between gap-1 px-1 py-1">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setCollapsedFolders((prev) => ({
                                            ...prev,
                                            [folder._id]: !prev[folder._id],
                                        }))
                                    }
                                    className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                                >
                                    {isCollapsed ? (
                                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                                    ) : (
                                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                                    )}
                                    {isCollapsed ? (
                                        <Folder
                                            className="h-3.5 w-3.5 shrink-0"
                                            style={{ color: folder.color || '#475569' }}
                                        />
                                    ) : (
                                        <FolderOpen
                                            className="h-3.5 w-3.5 shrink-0"
                                            style={{ color: folder.color || '#475569' }}
                                        />
                                    )}
                                    <span className="truncate">{folder.name}</span>
                                    <span className="text-[10px] font-normal text-[var(--text-muted)]">
                                        ({folderLists.length})
                                    </span>
                                </button>

                                <div className="flex shrink-0 items-center gap-0.5 opacity-80 group-hover:opacity-100">
                                    <button
                                        type="button"
                                        aria-label={`Agregar lista en ${folder.name}`}
                                        onClick={() => openCreateList(folder._id)}
                                        className="rounded p-1 text-[var(--text-muted)] hover:bg-white hover:text-[var(--text-primary)] cursor-pointer"
                                    >
                                        <Plus className="h-3 w-3" />
                                    </button>
                                    <button
                                        type="button"
                                        aria-label={`Editar carpeta ${folder.name}`}
                                        onClick={() => openEditFolder(folder)}
                                        className="rounded p-1 text-[var(--text-muted)] hover:bg-white hover:text-[var(--text-primary)] cursor-pointer"
                                    >
                                        <Pencil className="h-3 w-3" />
                                    </button>
                                    <button
                                        type="button"
                                        aria-label={`Eliminar carpeta ${folder.name}`}
                                        onClick={() => handleDeleteFolder(folder)}
                                        className="rounded p-1 text-[var(--text-muted)] hover:bg-red-50 hover:text-[var(--status-danger)] cursor-pointer"
                                    >
                                        <Trash2 className="h-3 w-3" />
                                    </button>
                                </div>
                            </div>

                            {!isCollapsed && (
                                <div className="mt-1 space-y-0.5">
                                    {folderLists.length === 0 ? (
                                        <p className="ml-5 px-2 py-1 text-[11px] text-[var(--text-muted)]">
                                            Arrastra listas aquí
                                        </p>
                                    ) : (
                                        folderLists.map((list) => renderListRow(list, true))
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}

                <div
                    aria-label="Sin carpeta"
                    onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverKey('root');
                    }}
                    onDragLeave={() => {
                        if (dragOverKey === 'root') setDragOverKey(null);
                    }}
                    onDrop={(e) => {
                        e.preventDefault();
                        void handleDropMove(null);
                    }}
                    className={`rounded-[var(--radius-md)] p-1 transition-colors ${
                        dragOverKey === 'root'
                            ? 'bg-[var(--accent-soft)] ring-2 ring-[var(--accent-primary)]'
                            : ''
                    }`}
                >
                    {sortedFolders.length > 0 && (
                        <p className="mb-1 px-1.5 text-[11px] font-medium uppercase tracking-wide text-[var(--text-muted)]">
                            Sin carpeta
                        </p>
                    )}
                    <div className="space-y-0.5">
                        {rootLists.map((list) => renderListRow(list, false))}
                        {rootLists.length === 0 && sortedFolders.length === 0 && (
                            <p className="px-2 py-2 text-xs text-[var(--text-muted)]">
                                Crea una carpeta o una lista para organizar tus tareas.
                            </p>
                        )}
                    </div>
                </div>
            </div>

            <Dialog open={folderModalOpen} onOpenChange={setFolderModalOpen}>
                <DialogContent>
                    <DialogTitle>{editingFolder ? 'Editar carpeta' : 'Nueva carpeta'}</DialogTitle>
                    <DialogDescription className="mt-1">
                        Agrupa listas relacionadas dentro de una carpeta.
                    </DialogDescription>
                    <form onSubmit={handleSaveFolder} className="mt-4 space-y-4">
                        <Input
                            id="folder-name-input"
                            label="Nombre de la carpeta"
                            placeholder="Trabajo, Estudios, Personal..."
                            value={folderName}
                            onChange={(e) => setFolderName(e.target.value)}
                            required
                        />
                        <div className="flex items-center gap-3">
                            <label htmlFor="folder-color-input" className="text-xs font-medium text-[var(--text-secondary)]">
                                Color
                            </label>
                            <input
                                id="folder-color-input"
                                type="color"
                                value={folderColor}
                                onChange={(e) => setFolderColor(e.target.value)}
                                className="h-8 w-12 cursor-pointer rounded border border-[var(--border-default)] bg-transparent p-0.5"
                            />
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setFolderModalOpen(false)}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={createFolder.isPending || updateFolder.isPending}>
                                Guardar carpeta
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={listModalOpen} onOpenChange={setListModalOpen}>
                <DialogContent>
                    <DialogTitle>{editingList ? 'Editar lista' : 'Nueva lista'}</DialogTitle>
                    <DialogDescription className="mt-1">
                        Organiza tus tareas agrupándolas en listas temáticas.
                    </DialogDescription>
                    <form onSubmit={handleSaveList} className="mt-4 space-y-4">
                        <Input
                            id="list-name-input"
                            label="Nombre"
                            placeholder="Trabajo, Hogar, Compras..."
                            value={listName}
                            onChange={(e) => setListName(e.target.value)}
                            required
                        />

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="list-folder-select" className="text-xs font-medium text-[var(--text-secondary)]">
                                Carpeta
                            </label>
                            <select
                                id="list-folder-select"
                                value={listFolderId}
                                onChange={(e) => setListFolderId(e.target.value)}
                                className="h-10 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm"
                            >
                                <option value="">Sin carpeta</option>
                                {sortedFolders.map((folder) => (
                                    <option key={folder._id} value={folder._id}>
                                        {folder.name}
                                    </option>
                                ))}
                            </select>
                        </div>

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
                            <Button type="button" variant="outline" onClick={() => setListModalOpen(false)}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={createList.isPending || updateList.isPending}>
                                Guardar
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </aside>
    );
};

export default ListsTreeSidebar;
