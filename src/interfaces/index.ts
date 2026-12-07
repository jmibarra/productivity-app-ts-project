export interface User {
    _id: string;
    username: string;
    email: string;
    fullName: string;
    avatarUrl?: string;
}

export interface ApiErrorPayload {
    error: {
        code: string;
        message: string;
        details?: unknown;
    };
}
