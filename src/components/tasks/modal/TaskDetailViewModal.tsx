import React from 'react';
import { Task, TaskList } from '../../../interfaces/tasks';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../../ui/Dialog';
import TaskForm from '../taskForm/TaskForm';
import { TaskFormValues } from '../taskForm/schemas';

interface TaskDetailViewModalProps {
    open: boolean;
    task: Task | null;
    defaultListId: string | null;
    lists: TaskList[];
    isSubmitting: boolean;
    onClose: () => void;
    onSubmit: (values: TaskFormValues) => Promise<void>;
    onDelete?: () => Promise<void>;
}

/**
 * Modal de creación o edición detallada de una tarea.
 */
const TaskDetailViewModal: React.FC<TaskDetailViewModalProps> = ({
    open,
    task,
    defaultListId,
    lists,
    isSubmitting,
    onClose,
    onSubmit,
    onDelete,
}) => (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
        <DialogContent>
            <DialogTitle>{task ? 'Editar tarea' : 'Nueva tarea'}</DialogTitle>
            <DialogDescription className="mt-1">
                {task ? 'Actualiza los detalles de tu tarea.' : 'Completa los campos para crear una tarea.'}
            </DialogDescription>
            <div className="mt-4">
                <TaskForm
                    initialTask={task}
                    defaultListId={defaultListId}
                    lists={lists}
                    isSubmitting={isSubmitting}
                    onSubmit={onSubmit}
                    onCancel={onClose}
                    onDelete={onDelete}
                />
            </div>
        </DialogContent>
    </Dialog>
);

export default TaskDetailViewModal;
