import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { User } from '../interfaces';
import { setAuthFailureHandler } from '../services/apiClient';
import { authService, LoginPayload, RegisterPayload, UpdateUserPayload } from '../services/authService';

interface AuthContextValue {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (payload: LoginPayload) => Promise<User>;
    register: (payload: RegisterPayload) => Promise<User>;
    logout: () => Promise<void>;
    updateProfile: (payload: UpdateUserPayload) => Promise<User>;
    deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/**
 * Proveedor de autenticación basado en cookie HttpOnly y /auth/me.
 */
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const queryClient = useQueryClient();
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const clearSessionState = useCallback(() => {
        setUser(null);
        queryClient.clear();
    }, [queryClient]);

    useEffect(() => {
        setAuthFailureHandler(() => {
            clearSessionState();
        });
        return () => {
            setAuthFailureHandler(null);
        };
    }, [clearSessionState]);

    useEffect(() => {
        let active = true;
        authService
            .getMe()
            .then((currentUser) => {
                if (active) setUser(currentUser);
            })
            .catch(() => {
                if (active) setUser(null);
            })
            .finally(() => {
                if (active) setIsLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const login = async (payload: LoginPayload) => {
        const loggedUser = await authService.login(payload);
        setUser(loggedUser);
        return loggedUser;
    };

    const register = async (payload: RegisterPayload) => {
        const createdUser = await authService.register(payload);
        setUser(createdUser);
        return createdUser;
    };

    const logout = async () => {
        try {
            await authService.logout();
        } finally {
            clearSessionState();
        }
    };

    const updateProfile = async (payload: UpdateUserPayload) => {
        if (!user) throw new Error('Usuario no autenticado');
        const updatedUser = await authService.updateUser(user._id, payload);
        setUser(updatedUser);
        return updatedUser;
    };

    const deleteAccount = async () => {
        if (!user) throw new Error('Usuario no autenticado');
        await authService.deleteUser(user._id);
        clearSessionState();
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: Boolean(user),
                isLoading,
                login,
                register,
                logout,
                updateProfile,
                deleteAccount,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextValue => {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error('useAuth debe utilizarse dentro de AuthProvider');
    }
    return ctx;
};
