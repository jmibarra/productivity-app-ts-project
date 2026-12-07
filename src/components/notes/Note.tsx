import React from 'react';
import Markdown from 'react-markdown';
import { Calendar, Star, Trash2 } from 'lucide-react';
import { format, isValid, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { Note as NoteModel } from '../../interfaces/notes';

interface NoteProps {
    note: NoteModel;
    onSelect: (note: NoteModel) => void;
    onToggleFavorite: (note: NoteModel) => void;
    onDelete: (noteId: string) => void;
}

const formatNoteDate = (value?: string | null, asLocalDate = false) => {
    if (!value) return '';
    if (asLocalDate && /^\d{4}-\d{2}-\d{2}/.test(value)) {
        const [year, month, day] = value.slice(0, 10).split('-').map(Number);
        const localDate = new Date(year, month - 1, day);
        if (!isValid(localDate)) return '';
        return format(localDate, 'd MMM yyyy', { locale: es });
    }
    const parsed = parseISO(value);
    if (!isValid(parsed)) return '';
    return format(parsed, 'd MMM yyyy', { locale: es });
};

/**
 * Tarjeta de nota con renderizado Markdown seguro (sin HTML crudo).
 */
const Note: React.FC<NoteProps> = ({ note, onSelect, onToggleFavorite, onDelete }) => {
    const customDateText = formatNoteDate(note.date, true);
    const fallbackDateText = formatNoteDate(note.updatedAt || note.createdAt, false);
    return (
        <article
            style={{ backgroundColor: note.color || '#FEF9C3' }}
            className="flex min-h-[210px] flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-default)] p-4 shadow-xs transition-shadow hover:shadow-md"
        >
            <div>
                <div className="mb-2 flex items-start justify-between gap-2">
                    <button
                        type="button"
                        onClick={() => onSelect(note)}
                        className="text-left text-base font-semibold text-[var(--text-primary)] hover:underline cursor-pointer"
                    >
                        {note.title}
                    </button>
                    <button
                        type="button"
                        aria-label={note.favorite ? 'Quitar de favoritos' : 'Marcar como favorita'}
                        onClick={() => onToggleFavorite(note)}
                        className="rounded p-1 text-[var(--text-secondary)] hover:bg-black/5 cursor-pointer"
                    >
                        <Star
                            className={`h-4 w-4 ${
                                note.favorite ? 'fill-amber-500 text-amber-500' : 'text-[var(--text-secondary)]'
                            }`}
                        />
                    </button>
                </div>

                <button
                    type="button"
                    onClick={() => onSelect(note)}
                    className="block w-full text-left text-sm text-[var(--text-secondary)] line-clamp-6 cursor-pointer"
                >
                    <div className="prose prose-sm max-w-none break-words">
                        <Markdown>{note.content || '*Nota vacía*'}</Markdown>
                    </div>
                </button>
            </div>

            <div className="mt-4 flex items-center justify-between pt-2 text-xs text-[var(--text-secondary)]">
                {customDateText ? (
                    <span className="inline-flex items-center gap-1 font-medium">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{customDateText}</span>
                    </span>
                ) : (
                    <span>{fallbackDateText}</span>
                )}
                <button
                    type="button"
                    aria-label={`Eliminar nota ${note.title}`}
                    onClick={() => onDelete(note._id)}
                    className="rounded p-1 hover:bg-black/10 hover:text-[var(--status-danger)] cursor-pointer"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
            </div>
        </article>
    );
};

export default Note;
