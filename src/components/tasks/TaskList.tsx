import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Task as TaskModel, TaskList as TaskListModel } from '../../interfaces/tasks';
import Task from './Task';
import { EmptyState } from '../ui/EmptyState';

interface TaskListProps {
    tasks: TaskModel[];
    lists: TaskListModel[];
    onToggleComplete: (task: TaskModel) => void;
    onSelectTask: (task: TaskModel) => void;
    onDeleteTask: (taskId: string) => void;
    onDragStartTask?: (task: TaskModel) => void;
    onDragEndTask?: () => void;
}

/**
 * Listado de tareas con asociación a su lista y estado vacío.
 */
const TaskList: React.FC<TaskListProps> = ({
    tasks,
    lists,
    onToggleComplete,
    onSelectTask,
    onDeleteTask,
    onDragStartTask,
    onDragEndTask,
}) => {
    if (tasks.length === 0) {
        return (
            <EmptyState
                icon={<CheckCircle2 className="h-10 w-10" />}
                title="No hay tareas en esta vista"
                description="Crea una tarea rápida arriba o abre el formulario completo para agregar detalles."
            />
        );
    }

    const listMap = new Map(lists.map((item) => [item._id, item]));

    return (
        <div className="space-y-2.5">
            {tasks.map((task) => (
                <Task
                    key={task._id}
                    task={task}
                    list={task.list ? listMap.get(task.list) : undefined}
                    onToggleComplete={onToggleComplete}
                    onSelect={onSelectTask}
                    onDelete={onDeleteTask}
                    onDragStartTask={onDragStartTask}
                    onDragEndTask={onDragEndTask}
                />
            ))}
        </div>
    );
};

export default TaskList;
