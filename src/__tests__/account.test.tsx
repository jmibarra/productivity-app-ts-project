import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider } from '../context/AuthContext';
import { AccountSettingsPage } from '../components/account/AccountSettingsPage';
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

describe('AccountSettingsPage Flow', () => {
    it('actualiza nombre/usuario, cierra sesión y elimina cuenta con confirmación', async () => {
        vi.mocked(authService.getMe).mockResolvedValue({
            _id: 'u1',
            email: 'account@example.com',
            username: 'alias1',
            fullName: 'Nombre Original',
        });
        vi.mocked(authService.updateUser).mockResolvedValue({
            _id: 'u1',
            email: 'account@example.com',
            username: 'alias2',
            fullName: 'Nombre Nuevo',
        });
        vi.mocked(authService.deleteUser).mockResolvedValue();

        const user = userEvent.setup();
        renderWithProviders(
            <AuthProvider>
                <AccountSettingsPage />
            </AuthProvider>
        );

        await screen.findByText('Correo registrado: account@example.com');

        const fullNameInput = screen.getByLabelText('Nombre completo');
        const usernameInput = screen.getByLabelText('Nombre de usuario');
        await waitFor(() => {
            expect(fullNameInput).toHaveValue('Nombre Original');
        });
        await user.clear(fullNameInput);
        await user.type(fullNameInput, 'Nombre Nuevo');
        await user.clear(usernameInput);
        await user.type(usernameInput, 'alias2');
        await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

        await waitFor(() => {
            expect(authService.updateUser).toHaveBeenCalledWith('u1', {
                fullName: 'Nombre Nuevo',
                username: 'alias2',
            });
        });

        await user.click(screen.getByRole('button', { name: 'Eliminar cuenta' }));
        await user.click(await screen.findByRole('button', { name: 'Sí, eliminar mi cuenta' }));

        await waitFor(() => {
            expect(authService.deleteUser).toHaveBeenCalledWith('u1');
        });
    });
});
