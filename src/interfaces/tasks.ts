export interface ListFolder {
    _id: string;
    name: string;
    color?: string;
    order: number;
    creator: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface TaskList {
    _id: string;
    name: string;
    icon?: string;
    color?: string;
    folder?: string | null;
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
