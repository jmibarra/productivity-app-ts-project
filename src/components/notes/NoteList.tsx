import React from 'react';
import { FileText } from 'lucide-react';
import { Note as NoteModel } from '../../interfaces/notes';
import Note from './Note';
import { EmptyState } from '../ui/EmptyState';

interface NoteListProps {
    notes: NoteModel[];
    onSelectNote: (note: NoteModel) => void;
    onToggleFavorite: (note: NoteModel) => void;
    onDeleteNote: (noteId: string) => void;
}

/**
 * Grilla responsive de notas en Markdown.
 */
const NoteList: React.FC<NoteListProps> = ({ notes, onSelectNote, onToggleFavorite, onDeleteNote }) => {
    if (notes.length === 0) {
        return (
            <EmptyState
                icon={<FileText className="h-10 w-10" />}
                title="Aún no tienes notas"
                description="Crea una nota en Markdown y organízala con colores."
            />
        );
    }

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {notes.map((note) => (
                <Note
                    key={note._id}
                    note={note}
                    onSelect={onSelectNote}
                    onToggleFavorite={onToggleFavorite}
                    onDelete={onDeleteNote}
                />
            ))}
        </div>
    );
};

export default NoteList;
