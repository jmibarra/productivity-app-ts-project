import React, { useMemo, useState } from 'react';
import {
    Calendar,
    CalendarDays,
    ChevronDown,
    ChevronRight,
    Folder,
    FolderPlus,
    GripVertical,
    Inbox,
    Pencil,
    Plus,
    Sunrise,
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

export type SmartTaskView = 'inbox' | 'today' | 'tomorrow' | 'next7';

export const LIST_ICONS = ['📋', '👤', '♻️', '🏠', '💼', '📌', '🎯', '🛒', '📚', '💡', '🏋️', '✈️'] as const;

export interface TaskSidebarCounts {
    inbox: number;
    today: number;
    tomorrow: number;
    next7: number;
    byList: Record<string, number>;
}

interface ListsTreeSidebarProps {
    lists: TaskList[];
    folders: ListFolder[];
    selectedListId: string | null;
    selectedSmartView: SmartTaskView;
    counts: TaskSidebarCounts;
    draggedTaskId?: string | null;
    onSelectSmartView: (view: SmartTaskView) => void;
    onSelectList: (listId: string | null) => void;
    onMoveTaskToList?: (taskId: string, targetListId: string | null) => Promise<void> | void;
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
 * Barra lateral en árbol con vistas inteligentes, carpetas limpias y listas arrastrables.
 */
const ListsTreeSidebar: React.FC<ListsTreeSidebarProps> = ({
    lists,
    folders,
    selectedListId,
    selectedSmartView,
    counts,
    draggedTaskId = null,
    onSelectSmartView,
    onSelectList,
    onMoveTaskToList,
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
    const [listIcon, setListIcon] = useState<string>('📋');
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
        setListIcon('📋');
        setListColor('#2563EB');
        setListFolderId(defaultFolderId);
        setListModalOpen(true);
    };

    const openEditList = (list: TaskList) => {
        setEditingList(list);
        setListName(list.name);
        setListIcon(list.icon || '📋');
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
                    payload: { name: trimmed, icon: listIcon, color: listColor, folder: targetFolder },
                });
                toast({ title: 'Lista actualizada', variant: 'success' });
            } else {
                const created = await createList.mutateAsync({
                    name: trimmed,
                    icon: listIcon,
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

    const smartViews: Array<{ id: SmartTaskView; label: string; count: number; icon: React.ReactNode }> = [
        {
            id: 'inbox',
            label: 'Bandeja de entrada',
            count: counts.inbox,
            icon: <Inbox className="h-4 w-4 text-slate-600" />,
        },
        { id: 'today', label: 'Hoy', count: counts.today, icon: <Calendar className="h-4 w-4 text-slate-600" /> },
        { id: 'tomorrow', label: 'Mañana', count: counts.tomorrow, icon: <Sunrise className="h-4 w-4 text-slate-600" /> },
        {
            id: 'next7',
            label: 'Próximos 7 días',
            count: counts.next7,
            icon: <CalendarDays className="h-4 w-4 text-slate-600" />,
        },
    ];

    const getDraggedTaskFromEvent = (e: React.DragEvent): string | null => {
        if (draggedTaskId) return draggedTaskId;
        try {
            const fromTransfer = e.dataTransfer?.getData('application/x-task-id');
            return fromTransfer || null;
        } catch {
            return null;
        }
    };

    const renderListRow = (list: TaskList, indented = false) => {
        const isSelected = selectedListId === list._id;
        const dropKey = `list:${list._id}`;
        const isDropTarget =
            dragOverKey === dropKey && (Boolean(draggedTaskId) || draggedListId !== list._id);
        const listCount = counts.byList[list._id] ?? 0;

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
                onDragLeave={() => {
                    if (dragOverKey === dropKey) setDragOverKey(null);
                }}
                onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragOverKey(null);
                    const taskId = getDraggedTaskFromEvent(e);
                    if (taskId && onMoveTaskToList) {
                        void onMoveTaskToList(taskId, list._id);
                        return;
                    }
                    void handleDropMove(list.folder ?? null, list._id);
                }}
                className={`group flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-sm transition-colors ${
                    indented ? 'pl-6' : ''
                } ${
                    isDropTarget
                        ? 'bg-[var(--accent-soft)] ring-2 ring-[var(--accent-primary)]'
                        : isSelected
                        ? 'bg-slate-100 font-medium text-[var(--text-primary)]'
                        : 'text-[var(--text-primary)] hover:bg-slate-50'
                }`}
            >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                    <GripVertical
                        className="h-3.5 w-3.5 shrink-0 cursor-grab text-slate-300 opacity-0 transition-opacity group-hover:opacity-100"
                        aria-hidden="true"
                    />
                    <button
                        type="button"
                        onClick={() => onSelectList(list._id)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
                    >
                        <span className="shrink-0 text-base leading-none" aria-hidden="true">
                            {list.icon || '📋'}
                        </span>
                        <span className="truncate">{list.name}</span>
                    </button>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    <div className="hidden items-center gap-0.5 group-hover:flex group-focus-within:flex">
                        <button
                            type="button"
                            aria-label={`Editar lista ${list.name}`}
                            onClick={() => openEditList(list)}
                            className="rounded p-1 text-[var(--text-muted)] hover:bg-white hover:text-[var(--text-primary)] cursor-pointer"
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
                    <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: list.color || '#2563EB' }}
                    />
                    <span className="min-w-[16px] text-right text-xs text-slate-400">{listCount}</span>
                </div>
            </div>
        );
    };

    return (
        <aside
            aria-label="Árbol de listas y carpetas"
            className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3"
        >
            {/* Sección superior de vistas rápidas */}
            <nav aria-label="Vistas rápidas de tareas" className="space-y-0.5">
                {smartViews.map((view) => {
                    const isActive = selectedListId === null && selectedSmartView === view.id;
                    const isInboxDrop = view.id === 'inbox' && dragOverKey === 'inbox' && Boolean(draggedTaskId);
                    return (
                        <button
                            key={view.id}
                            type="button"
                            onClick={() => onSelectSmartView(view.id)}
                            onDragOver={
                                view.id === 'inbox'
                                    ? (e) => {
                                          e.preventDefault();
                                          setDragOverKey('inbox');
                                      }
                                    : undefined
                            }
                            onDragLeave={
                                view.id === 'inbox'
                                    ? () => {
                                          if (dragOverKey === 'inbox') setDragOverKey(null);
                                      }
                                    : undefined
                            }
                            onDrop={
                                view.id === 'inbox'
                                    ? (e) => {
                                          e.preventDefault();
                                          setDragOverKey(null);
                                          const taskId = getDraggedTaskFromEvent(e);
                                          if (taskId && onMoveTaskToList) {
                                              void onMoveTaskToList(taskId, null);
                                          }
                                      }
                                    : undefined
                            }
                            className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm transition-colors cursor-pointer ${
                                isInboxDrop
                                    ? 'bg-[var(--accent-soft)] ring-2 ring-[var(--accent-primary)] font-medium text-[var(--text-primary)]'
                                    : isActive
                                    ? 'bg-slate-100 font-medium text-[var(--text-primary)]'
                                    : 'text-[var(--text-primary)] hover:bg-slate-50'
                            }`}
                        >
                            <span className="flex min-w-0 items-center gap-3">
                                {view.icon}
                                <span className="truncate">{view.label}</span>
                            </span>
                            <span className="text-xs text-slate-400">{view.count}</span>
                        </button>
                    );
                })}
            </nav>

            <div className="my-3 border-t border-slate-100" />

            {/* Cabecera sutil Listas + acciones */}
            <div className="mb-1.5 flex items-center justify-between px-2">
                <span className="text-xs font-medium text-slate-400">Listas</span>
                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        aria-label="Nueva carpeta"
                        title="Nueva carpeta"
                        onClick={openCreateFolder}
                        className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-[var(--text-primary)] cursor-pointer"
                    >
                        <FolderPlus className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        aria-label="Nueva lista"
                        title="Nueva lista"
                        onClick={() => openCreateList('')}
                        className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-[var(--text-primary)] cursor-pointer"
                    >
                        <Plus className="h-4 w-4" />
                    </button>
                </div>
            </div>

            <div className="space-y-1">
                {sortedFolders.map((folder) => {
                    const isCollapsed = Boolean(collapsedFolders[folder._id]);
                    const folderLists = listsByFolder.get(folder._id) ?? [];
                    const folderCount = folderLists.reduce((acc, item) => acc + (counts.byList[item._id] ?? 0), 0);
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
                            className={`rounded-xl transition-colors ${
                                isFolderDropTarget
                                    ? 'bg-[var(--accent-soft)] ring-2 ring-[var(--accent-primary)]'
                                    : ''
                            }`}
                        >
                            <div className="group flex items-center justify-between gap-1 rounded-xl px-1.5 py-1.5 hover:bg-slate-50">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setCollapsedFolders((prev) => ({
                                            ...prev,
                                            [folder._id]: !prev[folder._id],
                                        }))
                                    }
                                    className="flex min-w-0 flex-1 items-center gap-2 text-left text-sm font-medium text-[var(--text-primary)] cursor-pointer"
                                >
                                    {isCollapsed ? (
                                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                    ) : (
                                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                    )}
                                    <Folder
                                        className="h-4 w-4 shrink-0"
                                        style={{ color: folder.color || '#334155' }}
                                    />
                                    <span className="truncate">{folder.name}</span>
                                </button>

                                <div className="flex shrink-0 items-center gap-1 pr-1">
                                    <div className="hidden items-center gap-0.5 group-hover:flex group-focus-within:flex">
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
                                    <span className="min-w-[16px] text-right text-xs text-slate-400">
                                        {folderCount}
                                    </span>
                                </div>
                            </div>

                            {!isCollapsed && (
                                <div className="mt-0.5 space-y-0.5">
                                    {folderLists.map((list) => renderListRow(list, true))}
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
                    className={`rounded-xl transition-colors ${
                        dragOverKey === 'root'
                            ? 'bg-[var(--accent-soft)] ring-2 ring-[var(--accent-primary)]'
                            : ''
                    }`}
                >
                    <div className="space-y-0.5">
                        {rootLists.map((list) => renderListRow(list, false))}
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
                            placeholder="Personal, Profesional, Hogar..."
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
                            placeholder="Trabajo, Rutinas, Compras..."
                            value={listName}
                            onChange={(e) => setListName(e.target.value)}
                            required
                        />

                        <div className="flex flex-col gap-1.5">
                            <span className="text-xs font-medium text-[var(--text-secondary)]">Ícono</span>
                            <div className="flex flex-wrap gap-1.5">
                                {LIST_ICONS.map((emoji) => (
                                    <button
                                        key={emoji}
                                        type="button"
                                        aria-label={`Ícono ${emoji}`}
                                        onClick={() => setListIcon(emoji)}
                                        className={`flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border text-base transition-colors cursor-pointer ${
                                            listIcon === emoji
                                                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                                                : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
                                        }`}
                                    >
                                        {emoji}
                                    </button>
                                ))}
                            </div>
                        </div>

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
