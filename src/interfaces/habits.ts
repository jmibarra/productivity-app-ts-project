export interface HabitGoal {
    type: 'daily' | 'quantity';
    target: number;
}

export interface HabitFrequency {
    type: 'daily' | 'weekly' | 'interval';
    details?: {
        days_of_week?: string[];
        weekly_target?: number;
        interval_days?: number;
    };
}

export interface Habit {
    _id: string;
    creator: string;
    name: string;
    description?: string;
    icon: string;
    goal: HabitGoal;
    frequency: HabitFrequency;
    createdAt?: string;
    updatedAt?: string;
}

export interface HabitsResponse {
    habits: Habit[];
    count: number;
}

export interface HabitRecord {
    _id: string;
    habit_id: string;
    date: string;
    progress: {
        completed: boolean;
        amount?: number | null;
    };
    notes?: string;
    createdAt?: string;
    updatedAt?: string;
}
