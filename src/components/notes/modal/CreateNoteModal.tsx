import React, { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Markdown from 'react-markdown';
import { Bold, Heading2, Italic, List } from 'lucide-react';
import { NOTE_PALETTE_COLORS, Note, NoteColor } from '../../../interfaces/notes';
import { NoteFormValues, noteSchema } from '../../../schemas/notes.schema';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../../ui/Dialog';
import { Input } from '../../ui/Input';
import { Button } from '../../ui/Button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/Tabs';

interface CreateNoteModalProps {
    open: boolean;
    note: Note | null;
    isSubmitting: boolean;
    onClose: () => void;
    onSubmit: (values: NoteFormValues) => Promise<void>;
    onDelete?: () => Promise<void>;
}

const isPaletteColor = (value?: string): value is NoteColor =>
    Boolean(value && NOTE_PALETTE_COLORS.includes(value as NoteColor));

const toDateInputValue = (value?: string | null): string => {
    if (!value) return '';
    return value.slice(0, 10);
};

/**
 * Modal de creación y edición de notas con editor Markdown, barra de formato y vista previa.
 */
const CreateNoteModal: React.FC<CreateNoteModalProps> = ({
    open,
    note,
    isSubmitting,
    onClose,
    onSubmit,
    onDelete,
}) => {
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: { errors },
    } = useForm<NoteFormValues>({
        resolver: zodResolver(noteSchema),
        defaultValues: {
            title: note?.title ?? '',
            content: note?.content ?? '',
            favorite: note?.favorite ?? false,
            color: isPaletteColor(note?.color) ? note.color : '#FEF9C3',
            date: toDateInputValue(note?.date),
        },
    });

    useEffect(() => {
        if (open) {
            reset({
                title: note?.title ?? '',
                content: note?.content ?? '',
                favorite: note?.favorite ?? false,
                color: isPaletteColor(note?.color) ? note.color : '#FEF9C3',
                date: toDateInputValue(note?.date),
            });
        }
    }, [open, note, reset]);

    const currentContent = watch('content');
    const selectedColor = watch('color');

    const insertMarkdownSnippet = (prefix: string, suffix = '') => {
        const el = textareaRef.current;
        const current = currentContent ?? '';
        if (!el) {
            setValue('content', `${current}${prefix}${suffix}`);
            return;
        }
        const start = el.selectionStart ?? current.length;
        const end = el.selectionEnd ?? current.length;
        const selected = current.slice(start, end);
        const updated = `${current.slice(0, start)}${prefix}${selected}${suffix}${current.slice(end)}`;
        setValue('content', updated, { shouldDirty: true });
    };

    const contentField = register('content');

    return (
        <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
            <DialogContent className="max-w-2xl">
                <DialogTitle>{note ? 'Editar nota' : 'Nueva nota'}</DialogTitle>
                <DialogDescription className="mt-1">
                    Escribe usando formato Markdown y elige un color de la paleta.
                </DialogDescription>

                <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                            <Input
                                label="Título"
                                placeholder="Título de la nota"
                                error={errors.title?.message}
                                {...register('title')}
                            />
                        </div>
                        <Input label="Fecha" type="date" {...register('date')} />
                    </div>

                    <Tabs defaultValue="edit">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <TabsList>
                                <TabsTrigger value="edit">Editar</TabsTrigger>
                                <TabsTrigger value="preview">Vista previa</TabsTrigger>
                            </TabsList>

                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    title="Negrita"
                                    onClick={() => insertMarkdownSnippet('**', '**')}
                                    className="rounded p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                                >
                                    <Bold className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    title="Cursiva"
                                    onClick={() => insertMarkdownSnippet('*', '*')}
                                    className="rounded p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                                >
                                    <Italic className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    title="Encabezado"
                                    onClick={() => insertMarkdownSnippet('## ')}
                                    className="rounded p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                                >
                                    <Heading2 className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    title="Lista"
                                    onClick={() => insertMarkdownSnippet('- ')}
                                    className="rounded p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                                >
                                    <List className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        <TabsContent value="edit">
                            <textarea
                                rows={8}
                                placeholder="Escribe en Markdown..."
                                className="w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3 font-mono text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                                {...contentField}
                                ref={(el) => {
                                    contentField.ref(el);
                                    textareaRef.current = el;
                                }}
                            />
                        </TabsContent>

                        <TabsContent value="preview">
                            <div
                                style={{ backgroundColor: selectedColor }}
                                className="min-h-[200px] rounded-[var(--radius-sm)] border border-[var(--border-default)] p-4 text-sm text-[var(--text-primary)]"
                            >
                                <Markdown>{currentContent || '*Nada para previsualizar*'}</Markdown>
                            </div>
                        </TabsContent>
                    </Tabs>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-[var(--text-secondary)]">Color:</span>
                            {NOTE_PALETTE_COLORS.map((hex) => (
                                <button
                                    key={hex}
                                    type="button"
                                    aria-label={`Color ${hex}`}
                                    onClick={() => setValue('color', hex)}
                                    style={{ backgroundColor: hex }}
                                    className={`h-6 w-6 rounded-full border transition-transform cursor-pointer ${
                                        selectedColor === hex
                                            ? 'scale-110 border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]'
                                            : 'border-slate-300'
                                    }`}
                                />
                            ))}
                        </div>

                        <label className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                            <input type="checkbox" className="h-4 w-4 rounded" {...register('favorite')} />
                            <span>Favorita</span>
                        </label>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                        {note && onDelete ? (
                            <Button type="button" variant="danger" size="sm" onClick={onDelete}>
                                Eliminar
                            </Button>
                        ) : (
                            <div />
                        )}
                        <div className="flex gap-2">
                            <Button type="button" variant="outline" onClick={onClose}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? 'Guardando...' : 'Guardar nota'}
                            </Button>
                        </div>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default CreateNoteModal;
