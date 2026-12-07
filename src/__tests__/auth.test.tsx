import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Login from '../components/login/Login';
import Register from '../components/register/Register';
import { AuthProvider } from '../context/AuthContext';
import { authService } from '../services/authService';
import { renderWithProviders } from './testUtils';

vi.mock('../services/authService', () => ({
    authService: {
        getMe: vi.fn(),
        login: vi.fn(),
        register: vi.fn(),
        logout: vi.fn(),
        updateUser: vi.fn(),
        deleteUser: vi.fn(),
    },
}));

describe('Auth Views (Login & Register)', () => {
    it('muestra error ante credenciales inválidas e inicia sesión correctamente', async () => {
        vi.mocked(authService.getMe).mockRejectedValue(new Error('401'));
        vi.mocked(authService.login)
            .mockRejectedValueOnce(new Error('401'))
            .mockResolvedValueOnce({
                _id: 'u1',
                email: 'demo@example.com',
                username: 'demo',
                fullName: 'Demo User',
            });

        const user = userEvent.setup();
        renderWithProviders(
            <AuthProvider>
                <Login />
            </AuthProvider>
        );

        await screen.findByRole('heading', { name: 'Iniciar sesión' });

        await user.type(screen.getByLabelText('Correo electrónico'), 'demo@example.com');
        await user.type(screen.getByLabelText('Contraseña'), 'bad');
        await user.click(screen.getByRole('button', { name: 'Ingresar' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Credenciales inválidas');

        await user.clear(screen.getByLabelText('Contraseña'));
        await user.type(screen.getByLabelText('Contraseña'), 'Password123!');
        await user.click(screen.getByRole('button', { name: 'Ingresar' }));

        await waitFor(() => {
            expect(authService.login).toHaveBeenCalledTimes(2);
        });
    });

    it('permite registrar un usuario nuevo desde Register', async () => {
        vi.mocked(authService.getMe).mockRejectedValue(new Error('401'));
        vi.mocked(authService.register).mockResolvedValue({
            _id: 'u2',
            email: 'new@example.com',
            username: 'newuser',
            fullName: 'New User',
        });

        const user = userEvent.setup();
        renderWithProviders(
            <AuthProvider>
                <Register />
            </AuthProvider>
        );

        await screen.findByRole('heading', { name: 'Crear cuenta' });

        await user.type(screen.getByLabelText('Nombre completo'), 'New User');
        await user.type(screen.getByLabelText('Usuario'), 'newuser');
        await user.type(screen.getByLabelText('Correo electrónico'), 'new@example.com');
        await user.type(screen.getByLabelText('Contraseña'), 'Password123!');
        await user.click(screen.getByRole('button', { name: 'Registrarme' }));

        await waitFor(() => {
            expect(authService.register).toHaveBeenCalledWith({
                fullName: 'New User',
                username: 'newuser',
                email: 'new@example.com',
                password: 'Password123!',
            });
        });
    });
});
