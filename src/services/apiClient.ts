import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { env } from '../config/env';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
    _retry?: boolean;
}

const AUTH_EXCLUDED_PATHS = ['/auth/login', '/auth/register', '/auth/refresh'];

let refreshPromise: Promise<void> | null = null;
let authFailureHandler: (() => void) | null = null;

/**
 * Registra el callback que limpia sesión y caché cuando falla la renovación del token.
 */
export const setAuthFailureHandler = (handler: (() => void) | null) => {
    authFailureHandler = handler;
};

export const apiClient = axios.create({
    baseURL: env.apiUrl,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

const refreshClient = axios.create({
    baseURL: env.apiUrl,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as RetryableRequestConfig | undefined;
        const status = error.response?.status;
        const requestUrl = originalRequest?.url || '';

        const isExcluded = AUTH_EXCLUDED_PATHS.some((path) => requestUrl.includes(path));

        if (status === 401 && originalRequest && !originalRequest._retry && !isExcluded) {
            originalRequest._retry = true;

            try {
                // Coordinador single-flight para evitar múltiples llamadas paralelas a /auth/refresh
                if (!refreshPromise) {
                    refreshPromise = refreshClient.post('/auth/refresh').then(() => undefined);
                }
                await refreshPromise;
                return apiClient(originalRequest);
            } catch (refreshError) {
                authFailureHandler?.();
                return Promise.reject(refreshError);
            } finally {
                refreshPromise = null;
            }
        }

        return Promise.reject(error);
    }
);
