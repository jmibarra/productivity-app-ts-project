export interface TaskList {
    _id: string;
    name: string;
    icon?: string;
    color?: string;
    order: number;
    creator: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface Task {
    _id: string;
    title: string;
    description?: string;
    completed: boolean;
    color?: string;
    dueDate?: string;
    priority?: number;
    list?: string | null;
    labels?: string[];
    creator: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface TasksResponse {
    tasks: Task[];
    count: number;
}
