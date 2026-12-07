import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Note } from '../../interfaces/notes';
import { NoteFormValues } from '../../schemas/notes.schema';
import { useCreateNote, useDeleteNote, useNotes, useUpdateNote } from '../../hooks/useNotes';
import NoteList from './NoteList';
import CreateNoteModal from './modal/CreateNoteModal';
import { Button } from '../ui/Button';
import { Skeleton } from '../ui/Skeleton';
import { useToast } from '../ui/Toast';

const Notes: React.FC = () => {
    const { toast } = useToast();
    const [modalOpen, setModalOpen] = useState(false);
    const [editingNote, setEditingNote] = useState<Note | null>(null);

    const notesQuery = useNotes(1, 50);
    const createNote = useCreateNote();
    const updateNote = useUpdateNote();
    const deleteNote = useDeleteNote();

    const notes = notesQuery.data?.notes ?? [];

    const handleSaveNote = async (values: NoteFormValues) => {
        const payload = {
            ...values,
            date: values.date ? values.date : null,
        };
        try {
            if (editingNote) {
                await updateNote.mutateAsync({ id: editingNote._id, payload });
                toast({ title: 'Nota actualizada', variant: 'success' });
            } else {
                await createNote.mutateAsync(payload);
                toast({ title: 'Nota creada', variant: 'success' });
            }
            setModalOpen(false);
            setEditingNote(null);
        } catch {
            toast({ title: 'No se pudo guardar la nota', variant: 'error' });
        }
    };

    const handleToggleFavorite = async (note: Note) => {
        try {
            await updateNote.mutateAsync({
                id: note._id,
                payload: { favorite: !note.favorite },
            });
        } catch {
            toast({ title: 'No se pudo actualizar favorita', variant: 'error' });
        }
    };

    const handleDeleteNote = async (noteId: string) => {
        try {
            await deleteNote.mutateAsync(noteId);
            toast({ title: 'Nota eliminada', variant: 'success' });
            setModalOpen(false);
            setEditingNote(null);
        } catch {
            toast({ title: 'No se pudo eliminar la nota', variant: 'error' });
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[var(--text-primary)]">Notas</h1>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                        Captura ideas en Markdown compatibles con Web y Mobile.
                    </p>
                </div>
                <Button
                    onClick={() => {
                        setEditingNote(null);
                        setModalOpen(true);
                    }}
                >
                    <Plus className="h-4 w-4" />
                    <span>Nueva nota</span>
                </Button>
            </div>

            {notesQuery.isLoading ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-48 w-full" />
                </div>
            ) : notesQuery.isError ? (
                <div
                    role="alert"
                    className="rounded-[var(--radius-md)] border border-red-200 bg-red-50 p-4 text-sm text-[var(--status-danger)]"
                >
                    No se pudieron cargar las notas. Intenta nuevamente.
                </div>
            ) : (
                <NoteList
                    notes={notes}
                    onSelectNote={(note) => {
                        setEditingNote(note);
                        setModalOpen(true);
                    }}
                    onToggleFavorite={handleToggleFavorite}
                    onDeleteNote={handleDeleteNote}
                />
            )}

            <CreateNoteModal
                open={modalOpen}
                note={editingNote}
                isSubmitting={createNote.isPending || updateNote.isPending}
                onClose={() => {
                    setModalOpen(false);
                    setEditingNote(null);
                }}
                onSubmit={handleSaveNote}
                onDelete={editingNote ? () => handleDeleteNote(editingNote._id) : undefined}
            />
        </div>
    );
};

export default Notes;
