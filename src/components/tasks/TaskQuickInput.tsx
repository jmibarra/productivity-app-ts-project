import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface TaskQuickInputProps {
    onCreateQuickTask: (title: string) => Promise<void>;
    isSubmitting: boolean;
}

/**
 * Barra de creación rápida de tareas en la lista activa.
 */
const TaskQuickInput: React.FC<TaskQuickInputProps> = ({ onCreateQuickTask, isSubmitting }) => {
    const [title, setTitle] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = title.trim();
        if (!trimmed) return;
        await onCreateQuickTask(trimmed);
        setTitle('');
    };

    return (
        <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
                aria-label="Agregar tarea rápida"
                placeholder="Añadir una tarea rápida..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
            />
            <Button type="submit" disabled={isSubmitting || !title.trim()}>
                <Plus className="h-4 w-4" />
                <span>Agregar</span>
            </Button>
        </form>
    );
};

export default TaskQuickInput;
