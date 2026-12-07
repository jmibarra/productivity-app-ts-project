export const NOTE_PALETTE_COLORS = [
    '#FEF9C3',
    '#DCFCE7',
    '#DBEAFE',
    '#FCE7F3',
    '#EDE9FE',
    '#FFEDD5',
] as const;

export type NoteColor = (typeof NOTE_PALETTE_COLORS)[number];

export interface Note {
    _id: string;
    title: string;
    content: string;
    favorite: boolean;
    color: string;
    date?: string | null;
    labels?: string[];
    creator: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface NotesResponse {
    notes: Note[];
    count: number;
}
